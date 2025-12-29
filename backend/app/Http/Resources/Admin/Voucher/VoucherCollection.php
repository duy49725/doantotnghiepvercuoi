<?php
// app/Http/Resources/Admin/Voucher/VoucherCollection.php

namespace App\Http\Resources\Admin\Voucher;

use Illuminate\Http\Resources\Json\ResourceCollection;

class VoucherCollection extends ResourceCollection
{
    public function toArray($request)
    {
        return [
            'data' => VoucherResource::collection($this->collection),
            'meta' => [
                'total' => $this->total(),
                'count' => $this->count(),
                'per_page' => $this->perPage(),
                'current_page' => $this->currentPage(),
                'total_pages' => $this->lastPage()
            ]
        ];
    }
}