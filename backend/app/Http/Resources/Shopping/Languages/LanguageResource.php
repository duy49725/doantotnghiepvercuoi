<?php

namespace App\Http\Resources\Shopping\Languages;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LanguageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'image' => $this->image,
            'desc' => $this->desc,
            'order' => $this->order,
            'status' => $this->status,
        ];
    }
}