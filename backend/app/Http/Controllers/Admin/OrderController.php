<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with(['user', 'voucher', 'shippingAddress', 'statusHistories'])
            ->orderBy('createdate', 'desc');

        if ($request->search) {
            $query->whereHas('user', fn($q) => $q->where('name', 'like', "%{$request->search}%"))
                ->orWhere('id', 'like', "%{$request->search}%");
        }

        if ($request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        return response()->json(['data' => $query->paginate(20)]);
    }

    public function show(Order $order)
    {
        $order->load(['user', 'voucher', 'shippingAddress', 'orderDetails.product', 'orderDetails.attributes', 'statusHistories.user']);
        return response()->json(['data' => $order]);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $isSameStatus = $order->status === $request->status;

        $request->validate([
            'status' => 'required|in:pending,confirmed,processing,shipped,delivered,cancelled',
            'note' => $isSameStatus ? 'required|string|min:5|max:500' : 'nullable|string|max:500'
        ], [
            'note.required' => 'Ghi chú là bắt buộc khi không thay đổi trạng thái',
            'note.min' => 'Ghi chú phải có ít nhất 5 ký tự'
        ]);

        $order->update(['status' => $request->status]);

        $order->statusHistories()->create([
            'status' => $request->status,
            'note' => $request->note,
            'user_id' => auth()->id(),
        ]);

        return response()->json([
            'message' => "Cập nhật trạng thái thành công!",
            'status' => $request->status,
            'history_count' => $order->statusHistories()->count()
        ]);
    }
}