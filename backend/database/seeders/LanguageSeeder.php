<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class LanguageSeeder extends Seeder
{
    public function run(): void
    {
        $languages = [
            [
                'name' => 'Tiếng Việt',
                'image' => 'vi.png',
                'desc' => 'Ngôn ngữ Tiếng Việt',
                'order' => 1,
                'status' => 'active',
            ],
            [
                'name' => 'English',
                'image' => 'en.png',
                'desc' => 'English language',
                'order' => 2,
                'status' => 'active',
            ],
        ];

        DB::table('languages')->insert($languages);
    }
}