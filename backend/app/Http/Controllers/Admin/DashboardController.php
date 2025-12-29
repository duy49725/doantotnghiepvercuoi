<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // Tổng số đơn hàng
        $totalOrders = Order::count();

        // Tổng doanh thu
        $totalRevenue = Order::sum('total_price');

        // Doanh thu hôm nay
        $todayRevenue = Order::whereDate('createdate', today())->sum('total_price');

        // Tổng số sản phẩm
        $totalProducts = Product::where('status', 'active')->count();

        // Top 5 sản phẩm bán chạy
        $topProducts = OrderDetail::select('product_id', DB::raw('SUM(volume) as total_volume'))
            ->groupBy('product_id')
            ->orderBy('total_volume', 'desc')
            ->take(5)
            ->get()
            ->map(function ($item) {
                $product = Product::find($item->product_id);
                return [
                    'name' => $product?->name ?? 'Unknown',
                    'total_volume' => $item->total_volume,
                    'price' => $product?->price ?? 0,
                ];
            });

        // Tổng số người dùng
        $totalUsers = User::count();

        // Người dùng mới (7 ngày)
        $newUsers = User::where('created_at', '>=', now()->subDays(7))->count();

        // Đơn hàng mới nhất (top 10)
        $recentOrders = Order::with(['user:id,firstname,lastname', 'orderDetails'])
            ->orderBy('createdate', 'desc')
            ->take(10)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'customer' => $order->user->firstname . ' ' . $order->user->lastname,
                    'total_price' => $order->total_price,
                    'createdate' => $order->createdate->format('Y-m-d'),
                    'status' => $order->status,
                ];
            });

        // Doanh thu theo tháng (6 tháng)
        $monthlyRevenue = Order::select(
                DB::raw('DATE_FORMAT(createdate, "%Y-%m") as month'),
                DB::raw('SUM(total_price) as revenue')
            )
            ->where('createdate', '>=', now()->subMonths(6))
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->pluck('revenue', 'month');  // Format cho Chart.js: { '2025-10': 1000000, ... }

        return response()->json([
            'totalOrders' => $totalOrders,
            'totalRevenue' => $totalRevenue,
            'todayRevenue' => $todayRevenue,
            'totalProducts' => $totalProducts,
            'topProducts' => $topProducts,
            'totalUsers' => $totalUsers,
            'newUsers' => $newUsers,
            'recentOrders' => $recentOrders,
            'monthlyRevenue' => $monthlyRevenue,
        ]);
    }
}