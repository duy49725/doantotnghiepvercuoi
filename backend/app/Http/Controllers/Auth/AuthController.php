<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\Auth\UserAuthResource;
use App\Http\Resources\Auth\ShippingAddressResource;
use App\Http\Requests\Auth\{
    RegisterRequest,
    LoginRequest,
    UpdateProfileRequest,
    UploadAvatarRequest,
    AddShippingAddressRequest,
    UpdateShippingAddressRequest
};
use App\Models\User;
use App\Models\ShippingAddress;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $user = User::create([
            'role_id'   => $request->role_id,
            'firstname' => $request->firstname,
            'lastname'  => $request->lastname,
            'address'   => $request->address,
            'phone'     => $request->phone,
            'email'     => $request->email,
            'password'  => Hash::make($request->password),
            'status'    => 'active',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Đăng ký thành công',
            'user'    => new UserAuthResource($user->load('role')),
            'token'   => $token,
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['success' => false, 'message' => 'Thông tin đăng nhập không đúng'], 401);
        }

        if ($user->status === 'inactive') {
            return response()->json(['success' => false, 'message' => 'Tài khoản đang bị khóa'], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Đăng nhập thành công',
            'user'    => new UserAuthResource($user->load('role')),
            'token'   => $token,
        ]);
    }

    public function checkAuth()
    {
        return response()->json([
            'success' => true,
            'user'    => new UserAuthResource(auth()->user()->load('role'))
        ]);
    }

    public function logout()
    {
        auth()->user()->currentAccessToken()->delete();
        return response()->json(['success' => true, 'message' => 'Đăng xuất thành công']);
    }

    public function getProfile()
    {
        $user = auth()->user()->load(['role', 'orders']);
        return response()->json([
            'success' => true,
            'user'    => new UserAuthResource($user)
        ]);
    }

    public function updateProfile(UpdateProfileRequest $request)
    {
        $user = auth()->user();
        $user->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật thông tin thành công',
            'user'    => new UserAuthResource($user->load(['role', 'orders']))
        ]);
    }

    public function uploadAvatar(UploadAvatarRequest $request)
    {
        $user = auth()->user();

        if ($user->avatar && Storage::exists('public/' . $user->avatar)) {
            Storage::delete('public/' . $user->avatar);
        }

        $path = $request->file('avatar')->store('avatars', 'public');
        $user->update(['avatar' => $path]);

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật avatar thành công',
            'avatar'  => asset('storage/' . $path),
        ]);
    }

    public function getShippingAddresses()
    {
        $addresses = ShippingAddress::where('user_id', auth()->id())->get();
        return response()->json([
            'success'   => true,
            'addresses' => ShippingAddressResource::collection($addresses)
        ]);
    }

    public function addShippingAddress(AddShippingAddressRequest $request)
    {
        if ($request->isDefault) {
            ShippingAddress::where('user_id', auth()->id())->update(['is_default' => false]);
        }

        $address = ShippingAddress::create([
            'user_id'     => auth()->id(),
            'name'        => $request->name,
            'phone'       => $request->phone,
            'address'     => $request->address,
            'city'        => $request->city,
            'country'     => $request->country,
            'email'       => $request->email,
            'desc'        => $request->desc,
            'is_default'  => $request->isDefault ?? false,
        ]);

        return response()->json([
            'success'  => true,
            'message'  => 'Thêm địa chỉ thành công',
            'address'  => new ShippingAddressResource($address)
        ], 201);
    }

    public function updateShippingAddress(UpdateShippingAddressRequest $request, $id)
    {
        $address = ShippingAddress::where('id', $id)->where('user_id', auth()->id())->firstOrFail();

        if ($request->isDefault) {
            ShippingAddress::where('user_id', auth()->id())->update(['is_default' => false]);
        }

        $address->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật địa chỉ thành công',
            'address' => new ShippingAddressResource($address)
        ]);
    }

    public function deleteShippingAddress($id)
    {
        $address = ShippingAddress::where('id', $id)->where('user_id', auth()->id())->firstOrFail();

        if ($address->is_default) {
            return response()->json(['success' => false, 'message' => 'Không thể xóa địa chỉ mặc định'], 403);
        }

        $address->delete();

        return response()->json(['success' => true, 'message' => 'Xóa địa chỉ thành công']);
    }

    public function getOrders()
    {
        $orders = Order::with([
            'orderDetails.product',                  // Load thông tin sản phẩm
            'orderDetails.attributes.attribute'      // Load thuộc tính từ OrderDetailAttribute
        ])
            ->where('author', auth()->id())
            ->orderBy('createdate', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'orders'  => $orders->map(function ($order) {
                $itemCount = $order->orderDetails->sum('volume');
                $firstImage = $order->orderDetails->first()?->product?->image;

                return [
                    'id'         => $order->id,
                    'orderCode'  => 'ORD-' . str_pad($order->id, 6, '0', STR_PAD_LEFT),
                    'date'       => $order->createdate->format('d/m/Y'),
                    'total'      => number_format($order->discount_total_price ?? $order->total_price, 0, ',', '.'),
                    'status'     => $order->status === 'active' ? 'processing' : $order->status,
                    'items'      => $itemCount,
                    'image'      => $firstImage ? asset('storage/' . $firstImage) : null,
                    'details'    => $order->orderDetails->map(function ($d) {
                        return [
                            'productId'   => $d->product_id,
                            'productName' => $d->product->name,
                            'price'       => number_format($d->price, 0, ',', '.'),
                            'volume'      => $d->volume,
                            'totalPrice'  => number_format($d->total_price, 0, ',', '.'),
                            'image'       => $d->product->image ? asset('storage/' . $d->product->image) : null,
                            'attributes'  => $d->attributes->map(function ($attr) {
                                return [
                                    'id'   => $attr->attribute->id ?? null,
                                    'name' => $attr->attribute->name ?? null,
                                ];
                            })->toArray(),
                        ];
                    })->toArray(),
                ];
            })
        ]);
    }
}
