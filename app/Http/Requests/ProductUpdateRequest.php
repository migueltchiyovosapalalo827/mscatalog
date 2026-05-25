<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'description' => ['required', 'string', 'min:5', 'max:2000'],
            'price' => ['required', 'numeric', 'min:0'],
            'categoryIds' => ['required', 'array', 'min:1'],
            'categoryIds.*' => ['required', 'integer', 'distinct', 'exists:categories,id'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}

