<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LanguageItemSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            // Tiếng Việt translations
            [
                'language_id' => 1, // ID của Tiếng Việt
                'language_key_id' => 1, // btn_buy
                'title' => 'Mua ngay',
                'desc' => 'Button Buy Now in Vietnamese',
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'language_id' => 1,
                'language_key_id' => 2, // lbl_color
                'title' => 'Màu sắc',
                'desc' => 'Color label in Vietnamese',
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'language_id' => 1,
                'language_key_id' => 3, // lbl_size
                'title' => 'Kích thước',
                'desc' => 'Size label in Vietnamese',
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // English translations
            [
                'language_id' => 2, // ID của English
                'language_key_id' => 1, // btn_buy
                'title' => 'Buy Now',
                'desc' => 'Button Buy Now in English',
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'language_id' => 2,
                'language_key_id' => 2, // lbl_color
                'title' => 'Color',
                'desc' => 'Color label in English',
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'language_id' => 2,
                'language_key_id' => 3, // lbl_size
                'title' => 'Size',
                'desc' => 'Size label in English',
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('language_items')->insert($items);
    }
}