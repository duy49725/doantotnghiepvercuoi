<?php

namespace App\Http\Requests\Admin\Role;

use Illuminate\Foundation\Http\FormRequest;

class StoreRoleRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name'        => 'required|string|max:255|unique:roles,name',
            'description' => 'nullable|string',
        ];
    }
}