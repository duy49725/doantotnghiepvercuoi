<?php
namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'role_id'    => 'required|exists:roles,id',
            'firstname'  => 'required|string|max:255',
            'lastname'   => 'required|string|max:255',
            'address'    => 'nullable|string|max:255',
            'phone'      => 'required|string|unique:users,phone',
            'email'      => 'required|email|unique:users,email',
            'password'   => 'required|string|min:8|confirmed',
        ];
    }
}