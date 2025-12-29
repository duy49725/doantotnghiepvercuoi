<?php

namespace App\Http\Resources\Shopping\Banner;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BannerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lang_id' => $this->lang_id,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'description' => $this->description,
            'image' => $this->image,
            'cta_text' => $this->cta_text,
            'cta_link' => $this->cta_link,
            'badge' => $this->badge,
            'theme' => $this->theme,
            'order' => $this->order,
            'status' => $this->status,
        ];
    }
}