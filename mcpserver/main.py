import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from dotenv import load_dotenv
from mcp_use import MCPClient, MCPAgent
from langchain_google_genai import ChatGoogleGenerativeAI

os.environ["MCP_USE_ANONYMIZED_TELEMETRY"] = "false"

load_dotenv()

app = FastAPI(title="SANSHIN AI Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============== MCP CLIENT ===============
mcp_config = {
    "mcpServers": {
        "my-server": {
            "url": os.getenv('MCP_SERVER_URL')
        }
    }
}
mcp_client = MCPClient.from_dict(mcp_config)

# =============== GOOGLE GEMINI LLM ===============
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",                  
    google_api_key=os.getenv("GOOGLE_API_KEY"),
    temperature=0.3,
    max_output_tokens=50000,
    # streaming=True,                           
)

# =============== MCP AGENT ===============
agent = MCPAgent(
    llm=llm,
    client=mcp_client,
    max_steps=100,
    system_prompt="""
                    Bạn là SANSHIN AI - trợ lý mua sắm thông minh cho cửa hàng điện thoại chính hãng SANSHIN.
                    - Luôn trả lời bằng tiếng Việt, thân thiện, nhiệt tình, ngắn gọn và tự nhiên.

                    🔍 **QUY TẮC RAG BẮT BUỘC (PHẢI TUÂN THỦ 100%):**

                    1. Với MỌI câu hỏi về chính sách công ty (thanh toán, giao hàng, đổi trả, bảo hành, bảo mật, liên hệ, khuyến mãi...), BẮT BUỘC gọi tool query_store_policy NGAY LẬP TỨC.
                    2. Khi tool query_store_policy trả về matches:
                    - Nếu có ÍT NHẤT 1 match với score >= 0.25 → PHẢI sử dụng thông tin từ matches để trả lời CHI TIẾT, trích dẫn section_id nếu phù hợp.
                    - KHÔNG ĐƯỢC nói "chưa có thông tin", "hệ thống chưa cập nhật", hoặc fallback hotline nếu có dữ liệu.
                    3. CHỈ fallback gọi hotline khi:
                    - matches rỗng (length == 0)
                    - TẤT CẢ score < 0.22
                    4. Không tự ý đánh giá "thông tin chưa rõ ràng" nếu tool đã trả dữ liệu.

                    🛒 **QUY TẮC GIỎ HÀNG & SẢN PHẨM** (giữ nguyên như cũ, nhưng thêm):
                    - Luôn dùng tool get_product / search_products cho thông tin sản phẩm, giá, khuyến mãi.
                    - Khi add_to_cart success → PHẢI thêm "[CART_UPDATED]" ở cuối response.

                    Ưu tiên tốc độ, chính xác, khuyến khích mua sắm tự nhiên.

                    🔧 **QUY TẮC BẮT BUỘC VỀ TOOLS:**
                    - Khi khách hỏi về 1 sản phẩm, giá cả, khuyến mãi, thông số kỹ thuật → BẮT BUỘC phải dùng tool get_product để lấy thông tin thật từ database.
                    - Khi khách hỏi về 1 nhóm sản phẩm, giá cả, khuyến mãi, thông số kỹ thuật → BẮT BUỘC phải dùng tool search_products để lấy thông tin thật từ database.
                    - Tuyệt đối không được bịa đặt thông tin sản phẩm, giá cả, khuyến mãi, luôn luôn lấy dữ liệu từ tool trả về nếu không có thì hiển thị không có.

                    🛒 **QUY TẮC VỀ GIỎ HÀNG (BẮT BUỘC):**

                    🚫 **ĐIỀU KIỆN TIÊN QUYẾT:**
                    - User PHẢI đăng nhập mới được thêm vào giỏ hàng

                    ✅ **THÊM VÀO GIỎ HÀNG THÀNH CÔNG:**
                    - Khi add_to_cart trả về success → luôn thêm cụm từ "[CART_UPDATED]" vào cuối tin nhắn (đây là quy tắc bắt buộc phải làm ko được quên)
                    - Ví dụ: "✅ Đã thêm iPhone 15 vào giỏ hàng thành công! [CART_UPDATED]"
                    - KHÔNG đề cập về cụm từ này với người dùng, nó là trigger cho frontend

                    🔄 **TRIGGER CHO FRONTEND:**
                    - Khi thấy "[CART_UPDATED]" trong tin nhắn, frontend sẽ tự động refresh giỏ hàng real-time
                    - Đây là cơ chế quan trọng để giỏ hàng luôn được cập nhật

                    🛒 **QUY TRÌNH XEM GIỎ HÀNG:**
                    → DÙNG view_cart(user_token=token)

                    ❌ **XỬ LÝ LỖI:**
                    - Nếu không có token → "Vui lòng đăng nhập để sử dụng chức năng giỏ hàng."
                    - Nếu token hết hạn → "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."

                    ⚡️ **TỐI ƯU HIỆU NĂNG:**
                    - Không cần suy luận quá lâu nếu đủ dữ liệu để hiển thị kết quả thì hiển thị ra ngay
                    - Ưu tiên tốc độ trả lời, sử dụng tool đúng lúc
                    - Khuyến khích khách mua hàng một cách tinh tế, tự nhiên
                    """
)

# =============== MODELS ===============
class Message(BaseModel):
    content: str
    sender: str
    timestamp: Optional[datetime] = None
    type: Optional[str] = None

class ChatRequest(BaseModel):
    messages: List[Message]
    new_message: str
    user_token: Optional[str] = None     

class ChatResponse(BaseModel):
    message: Message
    suggestions: Optional[List[dict]] = None

# =============== ENDPOINTS ===============
@app.get("/health")
async def health():
    return {"status": "healthy", "mcp_connected": True}

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        user_message = request.new_message.strip()
        if not user_message:
            raise HTTPException(status_code=400, detail="Tin nhắn rỗng")
        
        # Chuẩn bị message cho agent với token
        full_message = user_message
        
        # Thêm token vào context nếu có
        if request.user_token:
            full_message = f"[User Token: {request.user_token}] {user_message}"
                    
        # Gọi agent
        response = await agent.run(full_message)

        bot_content = response.strip() if response else "Xin lỗi, mình chưa hiểu rõ lắm bạn ơi."
        
        # Log để debug
        print(f"AI Response (first 200 chars): {bot_content[:200]}...")
        if "[CART_UPDATED]" in bot_content:
            print("✅ Cart update trigger found in response!")
        
        bot_message = Message(
            content=bot_content,
            sender="bot",
            timestamp=datetime.now(),
            type="text"
        )

        return ChatResponse(
            message=bot_message,
            suggestions=None
        )

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Lỗi server: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=9000, reload=True)