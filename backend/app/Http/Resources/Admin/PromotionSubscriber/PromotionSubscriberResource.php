<?php

namespace App\Http\Resources\Admin\PromotionSubscriber;

use Illuminate\Http\Resources\Json\JsonResource;

class PromotionSubscriberResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'email' => $this->email,
            'status' => $this->status,
            'subscribed_at' => $this->subscribed_at?->toDateTimeString(),
            'created_at' => $this->created_at?->toDateTimeString(),
            'updated_at' => $this->updated_at?->toDateTimeString(),
        ];
    }
}