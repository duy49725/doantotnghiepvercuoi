<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LanguageKeySeeder extends Seeder
{
    public function run(): void
    {
        $keys = [
            [
                'title' => 'btn_buy',
                'desc' => 'Button text for Buy Now',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'lbl_color',
                'desc' => 'Label for Color attribute',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'lbl_size',
                'desc' => 'Label for Size attribute',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('language_keys')->insert($keys);
    }
}