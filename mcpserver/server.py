import os
import requests
import json
from typing import Optional, List
from dotenv import load_dotenv
from fastmcp import FastMCP
from rag.policy_store import PolicyStore

load_dotenv()

mcp = FastMCP("sanshin-integrated-mcp")
policy_store = PolicyStore()

API_BASE_URL = os.getenv('API_BASE_URL', 'http://localhost:8000/api')
API_LANG_ID = int(os.getenv('API_LANG_ID', '1'))

def format_price(price):
    """Format price with thousand separators"""
    if price is None:
        return "Liên hệ"
    try:
        if isinstance(price, str):
            price = float(price)
        return f"{price:,.0f} ₫".replace(",", ".")
    except (ValueError, TypeError):
        return "Liên hệ"

def create_product_card(product):
    """Tạo card sản phẩm dạng markdown"""
    name = product.get('name', '')
    price = product.get('price')
    original_price = product.get('originalPrice')
    discount = product.get('discount')
    rating = product.get('rating', 0)
    reviews = product.get('reviews', 0)
    image = product.get('image', '')
    badge = product.get('badge', '')
    category = product.get('category', '')
    
    card = f"### 📱 {name}\n"
    
    if badge:
        card += f"**🔖 {badge}**  "
    
    if rating and rating > 0:
        stars = "⭐" * int(rating)
        card += f"{stars} ({rating:.1f}/5) "
        if reviews and reviews > 0:
            card += f"({reviews} đánh giá)\n"
        else:
            card += "\n"
    else:
        card += "\n"
    
    if category:
        card += f"**Danh mục:** {category}\n"
    
    card += "\n"
    
    # Giá cả
    if discount and original_price and price and float(original_price) > float(price):
        card += f"**💸 Giá gốc:** ~~{format_price(original_price)}~~\n"
        card += f"**🎯 Giá khuyến mãi:** **{format_price(price)}**\n"
        try:
            discount_value = float(original_price) - float(price)
            card += f"**🔥 Giảm ngay:** **{discount}%** (Tiết kiệm {format_price(discount_value)})\n"
        except:
            card += f"**🔥 Giảm ngay:** **{discount}%**\n"
    elif price:
        card += f"**💸 Giá:** **{format_price(price)}**\n"
    
    return card

def create_detailed_product_info(product_detail):
    """Tạo thông tin chi tiết sản phẩm dạng markdown"""
    try:
        name = product_detail.get('name', '')
        price = product_detail.get('price', 0)
        original_price = product_detail.get('originalPrice')
        rating = product_detail.get('rating', 0)
        reviews = product_detail.get('reviews', 0)
        images = product_detail.get('images', [])
        
        info = f"# 📦 {name}\n\n"
        
        if rating and rating > 0:
            stars = "⭐" * int(rating)
            info += f"**Đánh giá:** {stars} **{rating:.1f}/5**"
            if reviews and reviews > 0:
                info += f" ({reviews} đánh giá)"
            info += "\n\n"
        
        if images and len(images) > 0:
            main_image = images[0]
            if '\\/' in main_image:
                main_image = main_image.replace('\\/', '/')
            info += f"![Ảnh sản phẩm]({main_image})\n\n"
        
        info += "## 💰 Giá sản phẩm\n"
        if original_price and price and float(original_price) > float(price):
            info += f"- **Giá gốc:** ~~{format_price(original_price)}~~\n"
            info += f"- **Giá khuyến mãi:** **{format_price(price)}**\n"
            try:
                discount_percent = int(((float(original_price) - float(price)) / float(original_price)) * 100)
                info += f"- **Tiết kiệm:** **{discount_percent}%** ({format_price(float(original_price) - float(price))})\n"
            except:
                info += f"- **Khuyến mãi đặc biệt**\n"
        elif price:
            info += f"- **Giá:** **{format_price(price)}**\n"
        else:
            info += f"- **Giá:** Liên hệ\n"
        info += "\n"
        
        specifications = product_detail.get('specifications', [])
        if specifications and isinstance(specifications, list):
            info += "## ⚙️ Thông số kỹ thuật\n"
            for spec in specifications[:10]:
                if isinstance(spec, dict) and 'key' in spec and 'value' in spec:
                    info += f"- **{spec['key']}:** {spec['value']}\n"
            info += "\n"
        
        features = product_detail.get('features', [])
        if features and isinstance(features, list):
            info += "## ✨ Tính năng nổi bật\n"
            for feature in features[:5]:
                if isinstance(feature, str):
                    info += f"- ✅ {feature}\n"
            info += "\n"
        
        if images and len(images) > 1:
            info += "## 🖼️ Hình ảnh sản phẩm\n"
            info += f"Sản phẩm có **{len(images)}** hình ảnh\n\n"
            for i, img_url in enumerate(images[1:4], 2):
                if '\\/' in img_url:
                    img_url = img_url.replace('\\/', '/')
                info += f"![Ảnh {i}]({img_url})\n\n"
        
        attributes = product_detail.get('attributes', [])
        if attributes and isinstance(attributes, list):
            info += "## 🎨 Tuỳ chọn\n"
            for attr in attributes:
                if isinstance(attr, dict) and 'parent_name' in attr:
                    info += f"**{attr['parent_name']}:**\n"
                    options = attr.get('options', [])
                    if options and isinstance(options, list):
                        for opt in options[:3]:
                            label = opt.get('label', '')
                            price_add = opt.get('price', 0)
                            if price_add and price_add > 0:
                                info += f"  - {label} (+{format_price(price_add)})\n"
                            else:
                                info += f"  - {label}\n"
                        if len(options) > 3:
                            info += f"  - ... và {len(options)-3} tuỳ chọn khác\n"
                    info += "\n"
        
        return info
    except Exception as e:
        print(f"❌ Error in create_detailed_product_info: {str(e)}")
        return f"# 📦 {product_detail.get('name', 'Sản phẩm')}\n\n**Lỗi khi hiển thị thông tin chi tiết**"

def create_cart_summary(cart_data):
    """Tạo summary giỏ hàng dạng markdown với ảnh"""
    try:
        if not isinstance(cart_data, dict):
            return "🛒 **Không thể tải thông tin giỏ hàng**\n\nVui lòng thử lại sau."
        
        cart_items = cart_data.get('data', [])
        total_items = cart_data.get('total_items', 0)
        total_price = cart_data.get('total_price', 0)
        
        if not cart_items or not isinstance(cart_items, list):
            return "🛒 **Giỏ hàng của bạn đang trống**\n\nHãy thêm sản phẩm để bắt đầu mua sắm! 🛍️"
        
        summary = f"# 🛒 Giỏ hàng của bạn\n\n"
        summary += f"**Tổng số sản phẩm:** {total_items} sản phẩm\n"
        summary += f"**Tổng tiền tạm tính:** **{format_price(total_price)}**\n\n"
        summary += "---\n\n"
        
        for i, item in enumerate(cart_items, 1):
            if not isinstance(item, dict):
                continue
                
            name = item.get('name', '')
            price = item.get('price', 0)
            original_price = item.get('originalPrice', 0)
            quantity = item.get('quantity', 1)
            variant = item.get('variant', '')
            image = item.get('image', '')
            
            if image:
                image = image.replace('\\/', '/')
            
            summary += f"## {i}. {name}\n\n"
            
            if image:
                summary += f"![{name}]({image})\n\n"
            
            summary += f"**📊 Thông tin:**\n"
            
            try:
                if float(original_price) > float(price):
                    discount = round((float(original_price) - float(price)) / float(original_price) * 100, 1)
                    summary += f"- **Giá gốc:** ~~{format_price(original_price)}~~\n"
                    summary += f"- **Giá khuyến mãi:** {format_price(price)}\n"
                    summary += f"- **Tiết kiệm:** {discount}% ({format_price(float(original_price) - float(price))})\n"
                else:
                    summary += f"- **Đơn giá:** {format_price(price)}\n"
            except:
                summary += f"- **Đơn giá:** {format_price(price)}\n"
            
            if variant:
                try:
                    variant_decoded = variant.encode('utf-8').decode('unicode_escape')
                    summary += f"- **Tuỳ chọn:** {variant_decoded}\n"
                except:
                    summary += f"- **Tuỳ chọn:** {variant}\n"
            
            summary += f"- **Số lượng:** {quantity}\n"
            
            try:
                item_total = float(price) * int(quantity)
                summary += f"- **Thành tiền:** **{format_price(item_total)}**\n\n"
            except:
                summary += f"- **Thành tiền:** {format_price(price)}\n\n"
                
            summary += "---\n\n"
        
        summary += f"## 💰 **TỔNG CỘNG: {format_price(total_price)}**\n\n"
        summary += "> 💡 *Lưu ý: Phí vận chuyển sẽ được tính khi thanh toán*\n\n"
        summary += "**📋 Tóm tắt:**\n"
        summary += f"- Số lượng sản phẩm: {total_items}\n"
        summary += f"- Tổng giá trị: {format_price(total_price)}\n"
        
        return summary
    except Exception as e:
        print(f"❌ Error in create_cart_summary: {str(e)}")
        return f"# ❌ Lỗi hiển thị giỏ hàng\n\nKhông thể hiển thị giỏ hàng. Lỗi: {str(e)}"

# ============================================
# PRODUCT INFORMATION TOOLS 
# ============================================

@mcp.tool()
def get_product(product_query: str) -> str:
    """
    Lấy thông tin chi tiết về một sản phẩm trong cửa hàng.
    Trả về định dạng markdown đẹp cho frontend.
    """
    try:
        search_url = f"{API_BASE_URL}/shopping/products"
        params = {
            'lang_id': API_LANG_ID,
            'search': product_query,
            'per_page': 1,
            'sort_by': 'popular'
        }

        search_resp = requests.get(search_url, params=params, timeout=10)
        search_data = search_resp.json()

        if not search_data.get('data'):
            return json.dumps({
                "success": False,
                "error": "Không tìm thấy sản phẩm",
                "query": product_query,
                "message": f"# 🔍 Không tìm thấy sản phẩm\n\nKhông tìm thấy sản phẩm phù hợp với **'{product_query}'**\n\n**💡 Gợi ý:**\n- Thử tìm với từ khóa khác\n- Kiểm tra chính tả\n- Dùng tên sản phẩm cụ thể hơn (ví dụ: iPhone 15 Pro Max 256GB)",
                "markdown": True
            }, ensure_ascii=False, indent=2)

        product = search_data['data'][0]
        product_slug = product['url']
        detail_url = f"{API_BASE_URL}/shopping/products/{product_slug}"

        detail_resp = requests.get(detail_url, params={'lang_id': API_LANG_ID}, timeout=10)
        product_detail = detail_resp.json()

        markdown_content = create_detailed_product_info(product_detail)
        
        product_detail_filtered = product_detail.copy()
        product_detail_filtered.pop('content', None)

        return json.dumps({
            "success": True,
            "query": product_query,
            "product": product_detail_filtered,
            "message": markdown_content,
            "markdown": True,
            "ai_instructions": {
                "what_to_do": "Dùng thông tin này để trả lời chính xác về sản phẩm",
                "key_points": ["Tên", "Giá", "Khuyến mãi", "Thông số nổi bật", "Đánh giá"],
                "tips": ["Nhấn mạnh ưu đãi nếu có", "Thân thiện, khuyến khích mua"]
            }
        }, ensure_ascii=False, indent=2)

    except requests.exceptions.Timeout:
        return json.dumps({
            "success": False, 
            "error": "Timeout", 
            "message": "# ⏰ Timeout\n\nHệ thống đang chậm, vui lòng thử lại sau 😊",
            "markdown": True
        }, ensure_ascii=False)
    except Exception as e:
        return json.dumps({
            "success": False, 
            "error": str(e), 
            "message": f"# ❌ Lỗi\n\nLỗi khi lấy thông tin sản phẩm: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

@mcp.tool()
def search_products(
    query: str = "",
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    sort_by: Optional[str] = "popular",
    per_page: int = 8,
    page: int = 1,
    category: Optional[str] = None,
    user_token: Optional[str] = None
) -> str:
    """
    Tìm kiếm nhiều sản phẩm theo từ khóa, lọc giá, danh mục, sắp xếp.
    Trả về định dạng markdown đẹp.
    """
    try:
        params = {
            'lang_id': API_LANG_ID,
            'per_page': per_page,
            'page': page,
            'sort_by': sort_by,
        }

        if query.strip():
            params['search'] = query.strip()

        if min_price is not None:
            params['price_min'] = min_price

        if max_price is not None:
            params['price_max'] = max_price

        if category:
            params['category'] = category

        url = f"{API_BASE_URL}/shopping/products"
        headers = {}
        if user_token:
            headers['Authorization'] = f'Bearer {user_token}'

        response = requests.get(url, params=params, headers=headers, timeout=12)
        response.raise_for_status()
        data = response.json()

        products = data.get('data', [])
        total = data.get('total', 0)
        current_page = data.get('current_page', 1)
        last_page = data.get('last_page', 1)
        
        if not products:
            markdown_content = f"# 🔍 Không tìm thấy sản phẩm\n\n"
            if query:
                markdown_content += f"Không tìm thấy sản phẩm nào phù hợp với **'{query}'**\n\n"
            if min_price or max_price:
                price_filter = ""
                if min_price:
                    price_filter += f"từ **{format_price(min_price)}** "
                if max_price:
                    price_filter += f"đến **{format_price(max_price)}**"
                if price_filter:
                    markdown_content += f"**Khoảng giá:** {price_filter}\n\n"
            if category:
                markdown_content += f"**Danh mục:** {category}\n\n"
            markdown_content += "💡 *Thử thay đổi từ khoá tìm kiếm hoặc bỏ bớt bộ lọc*"
        else:
            markdown_content = f"# 🔍 Kết quả tìm kiếm\n\n"
            if query:
                markdown_content += f"**Từ khoá:** '{query}'\n\n"
            
            filters_info = []
            if min_price or max_price:
                price_info = ""
                if min_price:
                    price_info += f"Từ {format_price(min_price)} "
                if max_price:
                    price_info += f"Đến {format_price(max_price)}"
                filters_info.append(f"💰 Giá: {price_info}")
            
            if category:
                filters_info.append(f"📂 Danh mục: {category}")
            
            if sort_by:
                sort_map = {
                    'popular': 'Phổ biến',
                    'price-low': 'Giá thấp đến cao',
                    'price-high': 'Giá cao đến thấp',
                    'newest': 'Mới nhất'
                }
                filters_info.append(f"🔧 Sắp xếp: {sort_map.get(sort_by, sort_by)}")
            
            if filters_info:
                markdown_content += "**Bộ lọc:**\n"
                for filter_info in filters_info:
                    markdown_content += f"- {filter_info}\n"
                markdown_content += "\n"
            
            # Pagination info
            markdown_content += f"**Hiển thị:** {len(products)}/{total} sản phẩm (Trang {current_page}/{last_page})\n\n"
            markdown_content += "---\n\n"
            
            # Products list
            for i, product in enumerate(products, 1):
                markdown_content += create_product_card(product)
                # Thêm ảnh sản phẩm
                image = product.get('image')
                if image:
                    # Fix URL ảnh
                    if '\\/' in image:
                        image = image.replace('\\/', '/')
                    markdown_content += f"![Ảnh sản phẩm {i}]({image})\n\n"
                markdown_content += "---\n\n"
            
            # Pagination suggestion
            if last_page > 1:
                markdown_content += f"**📄 Trang:** {current_page}/{last_page}\n"
                if current_page < last_page:
                    markdown_content += f"💡 *Dùng page={current_page + 1} để xem trang tiếp theo*"

        filtered_products = []
        for prod in products:
            filtered = {
                'id': prod.get('id'),
                'name': prod.get('name'),
                'price': prod.get('price'),
                'originalPrice': prod.get('originalPrice'),
                'discount': prod.get('discount'),
                'badge': prod.get('badge'),
                'rating': prod.get('rating'),
                'reviews': prod.get('reviews'),
                'image': prod.get('image'),
                'url': prod.get('url'),
                'category': prod.get('category'),
            }
            filtered_products.append(filtered)

        result = {
            "success": True,
            "query": query,
            "filters": {
                "min_price": min_price,
                "max_price": max_price,
                "sort_by": sort_by,
                "category": category,
                "page": page,
                "per_page": per_page
            },
            "total": total,
            "current_page": current_page,
            "last_page": last_page,
            "products": filtered_products,
            "message": markdown_content,
            "markdown": True,
            "ai_instructions": {
                "what_to_do": "Dùng danh sách sản phẩm này để trả lời khách",
                "tips": [
                    "Nếu có sản phẩm giảm giá → nhấn mạnh % giảm",
                    "Sắp xếp theo độ phù hợp với nhu cầu khách",
                    "Đề xuất dùng get_product để xem chi tiết từng sản phẩm"
                ]
            }
        }

        if not filtered_products:
            result["success"] = False
            result["message"] = markdown_content

        return json.dumps(result, ensure_ascii=False, indent=2)

    except requests.exceptions.Timeout:
        return json.dumps({
            "success": False,
            "error": "timeout",
            "message": "# ⏰ Timeout\n\nHệ thống đang chậm, vui lòng thử lại sau 😊",
            "markdown": True
        }, ensure_ascii=False)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e),
            "message": f"# ❌ Lỗi\n\nCó lỗi khi tìm kiếm sản phẩm: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

# ============================================
# CART MANAGEMENT TOOLS - UPDATED WITH MARKDOWN
# ============================================

@mcp.tool()
def add_to_cart(
    product_name: str,
    quantity: int = 1,
    attribute_ids: Optional[List[int]] = None,
    user_token: Optional[str] = None
) -> str:
    """
    Thêm sản phẩm vào giỏ hàng.
    Trả về markdown với cart summary.
    """
    if not user_token:
        return json.dumps({
            "success": False,
            "message": "# 🔒 Yêu cầu đăng nhập\n\nVui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!",
            "markdown": True,
            "ai_instructions": {"action": "require_login"}
        }, ensure_ascii=False)

    try:
        search_resp = requests.get(
            f"{API_BASE_URL}/shopping/products",
            params={'lang_id': API_LANG_ID, 'search': product_name, 'per_page': 1},
            timeout=10
        )
        search_data = search_resp.json()

        if not search_data.get('data'):
            return json.dumps({
                "success": False,
                "message": f"# ❌ Không tìm thấy\n\nKhông tìm thấy sản phẩm **'{product_name}'**",
                "markdown": True
            }, ensure_ascii=False)

        product = search_data['data'][0]
        product_id = product.get('id')

        cart_url = f"{API_BASE_URL}/shopping/cart"
        payload = {
            'product_id': product_id,
            'quantity': quantity,
            'lang_id': API_LANG_ID,
        }
        if attribute_ids:
            payload['attribute_ids'] = attribute_ids

        headers = {
            'Authorization': f'Bearer {user_token}',
            'Content-Type': 'application/json'
        }

        resp = requests.post(cart_url, json=payload, headers=headers, timeout=10)

        if resp.status_code == 401:
            return json.dumps({
                "success": False,
                "message": "# ⚠️ Phiên hết hạn\n\nPhiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                "markdown": True,
                "ai_instructions": {"action": "re_login"}
            }, ensure_ascii=False)

        resp.raise_for_status()
        data = resp.json()

        # Get updated cart for summary
        cart_resp = requests.get(
            f"{API_BASE_URL}/shopping/cart",
            headers={'Authorization': f'Bearer {user_token}'},
            params={'lang_id': API_LANG_ID},
            timeout=10
        )
        cart_data = cart_resp.json() if cart_resp.status_code == 200 else {}
        
        # Create markdown response
        markdown_content = f"# ✅ Thành công!\n\n"
        
        # Hiển thị ảnh sản phẩm vừa thêm
        product_image = product.get('image', '')
        if product_image:
            if '\\/' in product_image:
                product_image = product_image.replace('\\/', '/')
            markdown_content += f"![{product.get('name')}]({product_image})\n\n"
        
        markdown_content += f"Đã thêm **{product.get('name')}** vào giỏ hàng\n"
        markdown_content += f"**Số lượng:** {quantity}\n\n"
        
        if cart_data.get('data'):
            markdown_content += "---\n\n"
            markdown_content += "## 🛒 Giỏ hàng hiện tại\n\n"
            
            cart_items = cart_data.get('data', [])
            total_price = cart_data.get('total_price', 0)
            total_items = cart_data.get('total_items', 0)
            
            markdown_content += f"**Tổng số sản phẩm:** {total_items}\n"
            markdown_content += f"**Tổng tiền:** **{format_price(total_price)}**\n\n"
            
            # Show top 3 items với ảnh nhỏ
            for i, item in enumerate(cart_items[:3], 1):
                item_image = item.get('image', '')
                if item_image:
                    if '\\/' in item_image:
                        item_image = item_image.replace('\\/', '/')
                    markdown_content += f"{i}. ![Ảnh nhỏ {i}]({item_image}) "
                else:
                    markdown_content += f"{i}. "
                markdown_content += f"**{item.get('name')}** - {item.get('quantity')} x {format_price(item.get('price'))}\n"
            
            if len(cart_items) > 3:
                markdown_content += f"*... và {len(cart_items) - 3} sản phẩm khác*\n"
        
        markdown_content += "\n---\n\n"
        markdown_content += "**🎯 Gợi ý tiếp theo:**\n"
        markdown_content += "- Tiếp tục mua sắm\n"
        markdown_content += "- Xem giỏ hàng chi tiết\n"
        markdown_content += "- Thanh toán ngay\n\n"
        markdown_content += "[CART_UPDATED]"

        return json.dumps({
            "success": True,
            "message": markdown_content,
            "markdown": True,
            "product_added": product.get('name'),
            "quantity": quantity,
            "cart_summary": data.get('cart', {}),
            "ai_instructions": {
                "confirmation": f"✅ Đã thêm '{product.get('name')}' vào giỏ hàng!",
                "trigger": "CART_UPDATED",
                "next": ["Tiếp tục mua sắm", "Xem giỏ hàng", "Thanh toán"]
            }
        }, ensure_ascii=False, indent=2)

    except Exception as e:
        return json.dumps({
            "success": False, 
            "message": f"# ❌ Lỗi\n\nKhông thể thêm vào giỏ hàng: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

@mcp.tool()
def view_cart(user_token: Optional[str] = None) -> str:
    """
    Xem nội dung giỏ hàng hiện tại.
    Trả về markdown format đẹp.
    """
    if not user_token:
        return json.dumps({
            "success": False,
            "message": "# 🔒 Yêu cầu đăng nhập\n\nVui lòng đăng nhập để xem giỏ hàng",
            "markdown": True,
            "ai_instructions": {"action": "require_login"}
        }, ensure_ascii=False)

    try:
        headers = {'Authorization': f'Bearer {user_token}'}
        params = {'lang_id': API_LANG_ID}

        resp = requests.get(f"{API_BASE_URL}/shopping/cart", headers=headers, params=params, timeout=10)

        if resp.status_code == 401:
            return json.dumps({
                "success": False,
                "message": "# ⚠️ Phiên hết hạn\n\nPhiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                "markdown": True,
                "ai_instructions": {"action": "re_login"}
            }, ensure_ascii=False)

        resp.raise_for_status()
        data = resp.json()

        # Create markdown cart summary
        markdown_content = create_cart_summary(data)

        return json.dumps({
            "success": True,
            "message": markdown_content,
            "markdown": True,
            "cart": data,  # <-- QUAN TRỌNG: Thêm trường này để các hàm khác dùng
            "total_items": data.get('total_items', 0),
            "total_price": data.get('total_price', 0),
            "ai_instructions": {
                "what_to_do": "Hiển thị giỏ hàng cho khách với định dạng đẹp",
                "if_empty": "Giỏ hàng của bạn đang trống. Bạn muốn xem sản phẩm nào không?"
            }
        }, ensure_ascii=False, indent=2)

    except requests.exceptions.RequestException as e:
        return json.dumps({
            "success": False, 
            "error": str(e),
            "message": f"# ❌ Lỗi kết nối\n\nKhông thể kết nối đến server: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)
    except Exception as e:
        return json.dumps({
            "success": False, 
            "error": str(e),
            "message": f"# ❌ Lỗi\n\nKhông thể tải giỏ hàng: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

@mcp.tool()
def update_cart_item(
    cart_detail_id: int,
    quantity: int,
    user_token: Optional[str] = None
) -> str:
    """
    Cập nhật số lượng của một sản phẩm trong giỏ hàng.
    """
    if not user_token:
        return json.dumps({
            "success": False,
            "message": "# 🔒 Yêu cầu đăng nhập\n\nVui lòng đăng nhập để cập nhật giỏ hàng",
            "markdown": True,
            "ai_instructions": {"action": "require_login"}
        }, ensure_ascii=False)

    if quantity < 1:
        return json.dumps({
            "success": False, 
            "message": "# ⚠️ Lỗi\n\nSố lượng phải lớn hơn 0",
            "markdown": True
        })

    try:
        url = f"{API_BASE_URL}/shopping/cart/{cart_detail_id}"
        headers = {
            'Authorization': f'Bearer {user_token}',
            'Content-Type': 'application/json'
        }
        payload = {
            'quantity': quantity,
            'lang_id': API_LANG_ID
        }

        resp = requests.put(url, json=payload, headers=headers, timeout=10)

        if resp.status_code == 401:
            return json.dumps({
                "success": False,
                "message": "# ⚠️ Phiên hết hạn\n\nPhiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                "markdown": True,
                "ai_instructions": {"action": "re_login"}
            }, ensure_ascii=False)

        resp.raise_for_status()
        data = resp.json()

        # Get updated cart
        cart_resp = requests.get(
            f"{API_BASE_URL}/shopping/cart",
            headers={'Authorization': f'Bearer {user_token}'},
            params={'lang_id': API_LANG_ID},
            timeout=10
        )
        cart_data = cart_resp.json() if cart_resp.status_code == 200 else {}
        
        markdown_content = f"# ✅ Đã cập nhật\n\n"
        markdown_content += f"Đã cập nhật số lượng thành **{quantity}**\n\n"
        
        if cart_data.get('data'):
            markdown_content += "---\n\n"
            markdown_content += create_cart_summary(cart_data)
        
        markdown_content += "\n[CART_UPDATED]"

        return json.dumps({
            "success": True,
            "message": markdown_content,
            "markdown": True,
            "cart_summary": data.get('cart'),
            "ai_instructions": {
                "trigger": "CART_UPDATED",
                "confirmation": f"Đã cập nhật số lượng thành {quantity}"
            }
        }, ensure_ascii=False, indent=2)

    except Exception as e:
        return json.dumps({
            "success": False, 
            "message": f"# ❌ Lỗi\n\nKhông thể cập nhật: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

@mcp.tool()
def remove_cart_item(
    cart_detail_id: int,
    user_token: Optional[str] = None
) -> str:
    """
    Xóa một sản phẩm khỏi giỏ hàng.
    """
    if not user_token:
        return json.dumps({
            "success": False,
            "message": "# 🔒 Yêu cầu đăng nhập\n\nVui lòng đăng nhập để xóa sản phẩm",
            "markdown": True,
            "ai_instructions": {"action": "require_login"}
        }, ensure_ascii=False)

    try:
        url = f"{API_BASE_URL}/shopping/cart/{cart_detail_id}"
        headers = {'Authorization': f'Bearer {user_token}'}

        resp = requests.delete(url, headers=headers, timeout=10)

        if resp.status_code == 401:
            return json.dumps({
                "success": False,
                "message": "# ⚠️ Phiên hết hạn\n\nPhiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                "markdown": True,
                "ai_instructions": {"action": "re_login"}
            }, ensure_ascii=False)

        resp.raise_for_status()
        data = resp.json()

        # Get updated cart
        cart_resp = requests.get(
            f"{API_BASE_URL}/shopping/cart",
            headers={'Authorization': f'Bearer {user_token}'},
            params={'lang_id': API_LANG_ID},
            timeout=10
        )
        cart_data = cart_resp.json() if cart_resp.status_code == 200 else {}
        
        markdown_content = f"# ✅ Đã xóa\n\n"
        markdown_content += "Đã xóa sản phẩm khỏi giỏ hàng thành công!\n\n"
        
        if cart_data.get('data'):
            markdown_content += "---\n\n"
            markdown_content += create_cart_summary(cart_data)
        else:
            markdown_content += "🛒 **Giỏ hàng hiện đang trống**\n\n"
            markdown_content += "Hãy thêm sản phẩm mới để tiếp tục mua sắm! 🛍️"
        
        markdown_content += "\n[CART_UPDATED]"

        return json.dumps({
            "success": True,
            "message": markdown_content,
            "markdown": True,
            "cart_summary": data.get('cart'),
            "ai_instructions": {
                "trigger": "CART_UPDATED",
                "confirmation": "Đã xóa sản phẩm thành công!"
            }
        }, ensure_ascii=False, indent=2)

    except Exception as e:
        return json.dumps({
            "success": False, 
            "message": f"# ❌ Lỗi\n\nKhông thể xóa sản phẩm: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

@mcp.tool()
def clear_cart(user_token: Optional[str] = None) -> str:
    """
    Xóa toàn bộ sản phẩm trong giỏ hàng.
    """
    if not user_token:
        return json.dumps({
            "success": False,
            "message": "# 🔒 Yêu cầu đăng nhập\n\nVui lòng đăng nhập để xóa giỏ hàng",
            "markdown": True,
            "ai_instructions": {"action": "require_login"}
        }, ensure_ascii=False)

    try:
        view_result = json.loads(view_cart(user_token))
        if not view_result.get("success") or not view_result.get("cart", {}).get("data"):
            return json.dumps({
                "success": True,
                "message": "# ℹ️ Thông báo\n\nGiỏ hàng đã trống rồi! 🛒",
                "markdown": True
            }, ensure_ascii=False)

        items = view_result["cart"]["data"]
        headers = {'Authorization': f'Bearer {user_token}'}

        for item in items:
            cart_detail_id = item['id']
            requests.delete(
                f"{API_BASE_URL}/shopping/cart/{cart_detail_id}",
                headers=headers,
                timeout=10
            )

        markdown_content = "# ✅ Đã xóa toàn bộ\n\n"
        markdown_content += "Đã xóa toàn bộ sản phẩm trong giỏ hàng thành công!\n\n"
        markdown_content += "Giỏ hàng đã được làm mới hoàn toàn! 🆕\n\n"
        markdown_content += "Hãy thêm sản phẩm mới để bắt đầu mua sắm! 🛍️\n\n"
        markdown_content += "[CART_UPDATED]"

        return json.dumps({
            "success": True,
            "message": markdown_content,
            "markdown": True,
            "ai_instructions": {
                "trigger": "CART_UPDATED",
                "confirmation": "Giỏ hàng đã được làm mới hoàn toàn!"
            }
        }, ensure_ascii=False)

    except Exception as e:
        return json.dumps({
            "success": False, 
            "message": f"# ❌ Lỗi\n\nKhông thể xóa giỏ hàng: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)

# ============================================
# ORDER MANAGEMENT TOOLS
# ============================================

@mcp.tool()
def get_order_details(
    order_id: int,
    user_token: Optional[str] = None
) -> str:
    """
    Xem chi tiết đầy đủ của một đơn hàng.
    """
    if not user_token:
        return json.dumps({
            "success": False,
            "message": "# 🔒 Yêu cầu đăng nhập\n\nVui lòng đăng nhập để xem chi tiết đơn hàng",
            "markdown": True
        }, ensure_ascii=False)

    try:
        url = f"{API_BASE_URL}/shopping/order/{order_id}"
        headers = {'Authorization': f'Bearer {user_token}'}
        params = {'lang_id': API_LANG_ID}

        resp = requests.get(url, headers=headers, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()

        items = []
        for item in data.get('items', []):
            items.append({
                "name": item.get('name'),
                "quantity": item.get('quantity'),
                "price": item.get('price'),
                "variant": item.get('variant'),
                "product_id": item.get('product_id')
            })

        # Create markdown for order details
        markdown_content = f"# 📦 Đơn hàng #{order_id}\n\n"
        
        status = data.get('status', 'pending')
        status_icon = {
            'pending': '⏳',
            'confirmed': '✅',
            'shipping': '🚚',
            'delivered': '📦',
            'cancelled': '❌'
        }.get(status, '📋')
        
        markdown_content += f"**Trạng thái:** {status_icon} {status.upper()}\n"
        markdown_content += f"**Tổng tiền:** **{format_price(data.get('total_price', 0))}**\n\n"
        
        shipping_address = data.get('shipping_address')
        if shipping_address:
            markdown_content += f"**📬 Địa chỉ giao hàng:**\n{shipping_address}\n\n"
        
        markdown_content += "---\n\n"
        markdown_content += "## 🛍️ Sản phẩm đã đặt\n\n"
        
        for i, item in enumerate(items, 1):
            markdown_content += f"**{i}. {item['name']}**\n"
            if item.get('variant'):
                markdown_content += f"   Tuỳ chọn: {item['variant']}\n"
            markdown_content += f"   Số lượng: {item['quantity']}\n"
            markdown_content += f"   Đơn giá: {format_price(item['price'])}\n"
            markdown_content += f"   Thành tiền: **{format_price(item['price'] * item['quantity'])}**\n\n"

        return json.dumps({
            "success": True,
            "message": markdown_content,
            "markdown": True,
            "order_id": order_id,
            "status": data.get('status'),
            "total_price": data.get('total_price'),
            "shipping_address": data.get('shipping_address'),
            "items": items,
            "ai_instructions": {
                "what_to_do": "Trình bày chi tiết đơn hàng một cách rõ ràng, thân thiện"
            }
        }, ensure_ascii=False, indent=2)

    except Exception as e:
        return json.dumps({
            "success": False,
            "message": f"# ❌ Lỗi\n\nKhông thể lấy chi tiết đơn hàng: {str(e)}",
            "markdown": True
        }, ensure_ascii=False)
        
def _json_safe(obj):
    # convert các kiểu lạ (numpy) sang python type nếu có
    try:
        import numpy as np
        if isinstance(obj, (np.floating,)):
            return float(obj)
        if isinstance(obj, (np.integer,)):
            return int(obj)
    except Exception:
        pass
    raise TypeError(f"Type not serializable: {type(obj)}")

@mcp.tool()
def query_store_policy(query: str, top_k: int = 10) -> str:
    print("🔥 query_store_policy CALLED:", query)
    result = policy_store.query(query, k=top_k)
    return json.dumps(
        {"success": True, "query": query, **result},
        ensure_ascii=False,
        indent=2,
        default=_json_safe
    )

# ============================================
# MAIN EXECUTION
# ============================================

if __name__ == "__main__":
    mcp.run(transport="sse", host="0.0.0.0", port=8080)