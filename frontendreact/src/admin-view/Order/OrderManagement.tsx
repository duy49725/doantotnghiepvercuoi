import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from "../../components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "../../components/ui/table";
import axios from "axios";
import { Search, Filter, Eye } from "lucide-react";
import { toast } from "react-toastify";

interface User {
	id: number;
	firstname: string;
	lastname: string;
	email: string;
	phone?: string;
	avatar?: string | null;
}

interface ShippingAddress {
	id: number;
	address: string;
	phone?: string;
	email?: string;
}

interface Order {
	id: number;
	user?: User;
	shipping_address?: ShippingAddress;
	voucher_code?: string | null;
	total_price: string;
	discount_total_price: string;
	status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"; // ✅ FIX #1
	createdate: string;
}

const api = axios.create({
	baseURL: "http://localhost:8000/api/",
	headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const OrderManagement = () => {
	const [orders, setOrders] = useState<Order[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("all"); // ✅ FIX #2

	useEffect(() => {
		fetchOrders();
	}, [search, statusFilter]);

	const fetchOrders = async () => {
		setLoading(true);
		try {
			let url = "/orders";
			const params = new URLSearchParams();
			if (search) params.append("search", search);
			if (statusFilter !== "all") params.append("status", statusFilter); // ✅ FIX #3
			if (params.toString()) url += `?${params}`;

			const res = await api.get(url);
			setOrders(res.data.data.data || []);
		} catch (err) {
			console.error(err);
			toast.error("Lỗi tải danh sách đơn hàng");
		} finally {
			setLoading(false);
		}
	};

	const formatPrice = (price: string) =>
		parseFloat(price || "0").toLocaleString("vi-VN", { 
			style: "currency", 
			currency: "VND" 
		}); // ✅ FIX #4: VND

	// ✅ FIX #5: STATUS FUNCTIONS
	const getStatusText = (status: string) => {
		const texts: Record<string, string> = {
			pending: "⏳ Chờ xác nhận",
			confirmed: "✅ Đã xác nhận",
			processing: "🔄 Đang xử lý",
			shipped: "🚚 Đã giao",
			delivered: "✨ Hoàn thành",
			cancelled: "❌ Hủy"
		};
		return texts[status] || status;
	};

	const getStatusVariant = (status: string): "secondary" | "default" | "outline" | "destructive" => {
		const variants: Record<string, "secondary" | "default" | "outline" | "destructive"> = {
			pending: "secondary",
			confirmed: "default",
			processing: "outline",
			shipped: "outline",
			delivered: "default",
			cancelled: "destructive"
		};
		return variants[status] || "secondary";
	};

	if (loading)
		return (
			<div className="p-8 text-center">Đang tải danh sách đơn hàng...</div>
		);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<h1 className="text-2xl font-bold">Quản lý đơn hàng</h1>
				<div className="flex gap-2">
					<div className="relative">
						<Input
							placeholder="Tìm kiếm đơn hàng..."
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className="pl-10"
						/>
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" />
					</div>
					<Select value={statusFilter} onValueChange={setStatusFilter}>
						<SelectTrigger className="w-[200px]">
							<SelectValue placeholder="Tất cả trạng thái" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">Tất cả</SelectItem>
							<SelectItem value="pending">⏳ Chờ xác nhận</SelectItem>
							<SelectItem value="confirmed">✅ Đã xác nhận</SelectItem>
							<SelectItem value="processing">🔄 Đang xử lý</SelectItem>
							<SelectItem value="shipped">🚚 Đã giao</SelectItem>
							<SelectItem value="delivered">✨ Hoàn thành</SelectItem>
							<SelectItem value="cancelled">❌ Hủy</SelectItem>
						</SelectContent>
					</Select>
					<Button onClick={fetchOrders}>
						<Filter className="h-4 w-4 mr-2" />
						Lọc
					</Button>
				</div>
			</div>

			{/* Table */}
			<Card>
				<CardContent className="p-0">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>ID</TableHead>
								<TableHead>Khách hàng</TableHead>
								<TableHead>Địa chỉ</TableHead>
								<TableHead>Tổng tiền</TableHead>
								<TableHead>Giảm giá</TableHead>
								<TableHead>Voucher</TableHead>
								<TableHead>Ngày tạo</TableHead>
								<TableHead>Trạng thái</TableHead>
								<TableHead>Hành động</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{orders.length > 0 ? (
								orders.map((order) => (
									<TableRow key={order.id}>
										<TableCell className="font-medium">#{order.id}</TableCell>
										<TableCell>
											{order.user
												? `${order.user.firstname} ${order.user.lastname}`
												: "N/A"}
										</TableCell>
										<TableCell className="max-w-[150px] truncate">
											{order.shipping_address?.address || "N/A"}
										</TableCell>
										<TableCell className="font-semibold">
											{formatPrice(order.total_price)}
										</TableCell>
										<TableCell className="text-green-600">
											{formatPrice(order.discount_total_price)}
										</TableCell>
										<TableCell>
											<Badge
												variant={order.voucher_code ? "default" : "secondary"}
											>
												{order.voucher_code || "Không"}
											</Badge>
										</TableCell>
										<TableCell>
											{new Date(order.createdate).toLocaleDateString("vi-VN")}
										</TableCell>
										<TableCell>
											<Badge variant={getStatusVariant(order.status)}>
												{getStatusText(order.status)}
											</Badge>
										</TableCell>
										<TableCell>
											<Button variant="outline" size="sm" asChild>
												<a href={`/admin/orders/${order.id}`}>
													<Eye className="h-4 w-4" />
												</a>
											</Button>
										</TableCell>
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell colSpan={9} className="p-8 text-center text-gray-500">
										Không có đơn hàng
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
};

export default OrderManagement;