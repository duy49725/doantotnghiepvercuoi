<?php
namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'firstname' => 'required|string|max:255',
            'lastname'  => 'required|string|max:255',
            'email'     => 'required|email|unique:users,email,' . $this->user()->id,
            'phone'     => 'required|string|max:20|unique:users,phone,' . $this->user()->id,
            'address'   => 'nullable|string|max:255',
        ];
    }
}