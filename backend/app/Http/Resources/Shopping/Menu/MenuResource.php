<?php

namespace App\Http\Resources\Shopping\Menu;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MenuResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lang_id' => $this->lang_id,
            'parentid' => $this->parentid,
            'parentsid' => $this->parentsid,
            'name' => $this->name,
            'href' => $this->url,
            'order' => $this->order,
            'status' => $this->status,
            'badge' => $this->params['badge'] ?? null,
            'isNew' => $this->params['isNew'] ?? false,
            'isSale' => $this->params['isSale'] ?? false,
            'children' => MenuResource::collection($this->whenLoaded('children')),
        ];
    }
}
