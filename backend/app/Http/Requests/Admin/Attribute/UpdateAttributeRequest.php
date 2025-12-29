<?php

// app/Http/Requests/Admin/UpdateAttributeRequest.php
namespace App\Http\Requests\Admin\Attribute;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAttributeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $attributeId = $this->route('attribute');

        return [
            'lang_id'  => 'sometimes|required|exists:languages,id',
            'parentid' => 'nullable|exists:attributes,id',
            'name'     => "sometimes|required|string|max:255",
            'type'     => 'nullable|string|max:50',
            'color'    => 'nullable|string|max:50',
            'image'    => 'nullable',
            'order'    => 'nullable|integer',
            'status'   => 'nullable|in:active,inactive',
        ];
    }
}
