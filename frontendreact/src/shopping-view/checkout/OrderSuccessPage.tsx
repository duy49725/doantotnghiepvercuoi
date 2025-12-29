import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { CheckCircle, Home, MapPin, Package, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import axios from "axios";
import { toast } from "react-toastify";
import { useOutletContext } from "react-router-dom";

interface LayoutContext {
	selectedLangId: number;
}

interface OrderItem {
	id: string;
	name: string;
	price: number;
	quantity: number;
	image: string;
	variant?: string | null;
	product_id: number;
}

interface OrderResponse {
	order_id: string;
	items: OrderItem[];
	total_price: number;
	shipping_address: {
		full_name: string;
		phone: string;
		email: string | null;
		address: string;
		city: string;
		district: string;
		ward: string;
	};
	payment_method: string;
	shipping_method: string;
	note: string | null;
	status: string;
}

const OrderSuccessPage: React.FC = () => {
	const { selectedLangId } = useOutletContext<LayoutContext>();
	const navigate = useNavigate();
	const location = useLocation();
	const [order, setOrder] = useState<OrderResponse | null>(null);
	const [loading, setLoading] = useState(true);

	const formatPrice = (price: number) => {
		return new Intl.NumberFormat("vi-VN", {
			style: "currency",
			currency: "VND"
		}).format(price);
	};

	const fetchOrderDetails = async (orderId: string) => {
		setLoading(true);
		try {
			const response = await axios.get<OrderResponse>(
				`http://localhost:8000/api/shopping/order/${orderId}`,
				{
					params: { lang_id: selectedLangId },
					headers: {
						Authorization: `Bearer ${localStorage.getItem("token")}`
					}
				}
			);
			setOrder(response.data);
		} catch (error: any) {
			setOrder(null);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		const queryParams = new URLSearchParams(location.search);
		const orderId = queryParams.get("order_id");
		if (orderId) {
			fetchOrderDetails(orderId);
		} else {
			toast.error("Không tìm thấy mã đơn hàng");
			navigate("/cart");
		}
	}, [selectedLangId, location.search, navigate]);
  const hasMounted = useRef(false);

	useEffect(() => {
		if (hasMounted.current) {
			navigate("/");
		} else {
			hasMounted.current = true;
		}
	}, [selectedLangId, navigate]);

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
				<p>Đang tải chi tiết đơn hàng...</p>
			</div>
		);
	}

	if (!order) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
				<p className="text-red-500">
					Không thể tải đơn hàng. Vui lòng thử lại.
				</p>
			</div>
		);
	}

	const shippingFee = order.shipping_method === "express" ? 50000 : 0;
	const total = order.total_price + shippingFee;

	return (
		<div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 mt-20">
			<div className="container mx-auto px-4 py-8">
				{/* Header */}
				<div className="mb-8 text-center">
					<div className="flex justify-center mb-4">
						<div className="w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center">
							<CheckCircle className="w-8 h-8 text-green-600" />
						</div>
					</div>
					<h1 className="text-3xl md:text-4xl font-bold mb-2">
						Đặt hàng thành công!
					</h1>
					<p className="text-gray-600 dark:text-gray-400">
						Cảm ơn bạn đã đặt hàng. Mã đơn hàng:{" "}
						<span className="font-semibold">{order.order_id}</span>
					</p>
				</div>

				<div className="grid lg:grid-cols-3 gap-8">
					{/* Order Details */}
					<div className="lg:col-span-2 space-y-6">
						{/* Order Items */}
						<Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<div className="w-8 h-8 bg-blue-100 dark:bg-blue-950 rounded-full flex items-center justify-center">
										<Package className="w-4 h-4 text-blue-600" />
									</div>
									Chi tiết đơn hàng
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="space-y-3">
									{order.items.map((item) => (
										<div key={item.id} className="flex gap-3">
											<div className="relative flex-shrink-0">
												<img
													src={
														`http://127.0.0.1:8000/storage/${item.image}` ||
														"/placeholder.svg"
													}
													alt={item.name}
													className="w-16 h-16 rounded-lg object-cover bg-gray-100 dark:bg-gray-800"
												/>
												<div className="absolute -top-2 -right-2 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
													{item.quantity}
												</div>
											</div>
											<div className="flex-1 min-w-0">
												<h4 className="font-medium text-sm line-clamp-1">
													{item.name}
												</h4>
												{item.variant && (
													<p className="text-xs text-gray-500 dark:text-gray-400">
														{item.variant}
													</p>
												)}
												<p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1">
													{formatPrice(item.price * item.quantity)}
												</p>
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>

						{/* Shipping Address */}
						<Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-300 delay-150">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<div className="w-8 h-8 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center">
										<MapPin className="w-4 h-4 text-green-600" />
									</div>
									Địa chỉ giao hàng
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
									<p className="font-medium">
										{order.shipping_address.full_name}
									</p>
									<p>{order.shipping_address.phone}</p>
									<p>{order.shipping_address.address}</p>
									<p>
										{order.shipping_address.ward},{" "}
										{order.shipping_address.district},{" "}
										{order.shipping_address.city}
									</p>
									{order.shipping_address.email && (
										<p>Email: {order.shipping_address.email}</p>
									)}
									{order.note && (
										<p className="text-gray-500">Ghi chú: {order.note}</p>
									)}
								</div>
							</CardContent>
						</Card>

						{/* Shipping & Payment Method */}
						<Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-300 delay-300">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<div className="w-8 h-8 bg-purple-100 dark:bg-purple-950 rounded-full flex items-center justify-center">
										<Truck className="w-4 h-4 text-purple-600" />
									</div>
									Phương thức giao hàng & thanh toán
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div>
									<p className="font-medium">Phương thức giao hàng</p>
									<p className="text-sm text-gray-600 dark:text-gray-400">
										{order.shipping_method === "standard"
											? "Giao hàng tiêu chuẩn (3-5 ngày)"
											: "Giao hàng nhanh (1-2 ngày)"}
									</p>
								</div>
								<div>
									<p className="font-medium">Phương thức thanh toán</p>
									<p className="text-sm text-gray-600 dark:text-gray-400">
										{order.payment_method === "cod"
											? "Thanh toán khi nhận hàng"
											: order.payment_method === "bank"
											? "Chuyển khoản ngân hàng"
											: order.payment_method === "card"
											? "Thẻ tín dụng/Ghi nợ"
											: "Ví điện tử MoMo"}
									</p>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Order Summary */}
					<div className="lg:col-span-1">
						<div className="sticky top-4 space-y-4">
							<Card className="animate-in fade-in-0 slide-in-from-right-4 duration-300">
								<CardHeader>
									<CardTitle>Tóm tắt đơn hàng</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="space-y-2">
										<div className="flex justify-between text-sm">
											<span className="text-gray-600 dark:text-gray-400">
												Tạm tính
											</span>
											<span className="font-medium">
												{formatPrice(order.total_price)}
											</span>
										</div>
										<div className="flex justify-between text-sm">
											<span className="text-gray-600 dark:text-gray-400">
												Phí vận chuyển
											</span>
											<span className="font-medium">
												{shippingFee === 0
													? "Miễn phí"
													: formatPrice(shippingFee)}
											</span>
										</div>
									</div>
									<Separator />
									<div className="flex justify-between text-lg font-bold">
										<span>Tổng cộng</span>
										<span className="text-blue-600 dark:text-blue-400">
											{formatPrice(total)}
										</span>
									</div>
									<div className="space-y-2">
										<Button
											asChild
											className="w-full h-12 text-base font-medium"
										>
											<Link to="/">
												<Home className="w-5 h-5 mr-2" />
												Tiếp tục mua sắm
											</Link>
										</Button>
										<Button
											asChild
											variant="outline"
											className="w-full h-12 text-base font-medium"
										>
											<Link to="/profile?tab=orders">Xem đơn hàng</Link>
										</Button>
									</div>
								</CardContent>
							</Card>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default OrderSuccessPage;
