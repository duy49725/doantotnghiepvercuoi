<?php
namespace App\Http\Resources\Auth;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class UserAuthResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'userId'    => $this->id,
            'fullName'  => $this->firstname . ' ' . $this->lastname,
            'email'     => $this->email,
            'phone'     => $this->phone ?? null,
            'address'   => $this->address ?? null,
            'avatar'    => $this->avatar ? asset('storage/' . $this->avatar) : null,
            'role'      => [
                'id'   => $this->role->id,
                'name' => $this->role->name,
            ],
            'status'    => $this->status,
            'joinDate'  => $this->created_at?->format('d/m/Y'),
            'totalOrders' => $this->whenLoaded('orders', fn() => $this->orders()->count()),
            'totalSpent'  => $this->whenLoaded('orders', fn() => number_format($this->orders()->sum('total_price'), 0, ',', '.')),
        ];
    }
}