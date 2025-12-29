<?php
namespace App\Http\Resources\Auth;

use Illuminate\Http\Resources\Json\JsonResource;

class ShippingAddressResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id'        => $this->id,
            'name'      => $this->name,
            'fullName'  => $this->name,
            'phone'     => $this->phone,
            'address'   => $this->address,
            'city'      => $this->city,
            'country'   => $this->country,
            'email'     => $this->email,
            'desc'      => $this->desc,
            'isDefault' => (bool) $this->is_default,
        ];
    }
}