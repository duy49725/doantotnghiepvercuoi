<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            LanguageSeeder::class,
            LanguageKeySeeder::class,
            LanguageItemSeeder::class,
        ]);

        DB::table('attribute')->insert([
            [
                'lang_id' => 1,
                'parentid' => null,
                'name' => 'Màu sắc',
                'type' => 'select',
                'color' => '#FF0000',
                'image' => null,
                'order' => 1,
                'status' => 'active',
            ],
            [
                'lang_id' => 2,
                'parentid' => null,
                'name' => 'Color',
                'type' => 'select',
                'color' => '#FF0000',
                'image' => null,
                'order' => 1,
                'status' => 'active',
            ],
        ]);
    }
}
