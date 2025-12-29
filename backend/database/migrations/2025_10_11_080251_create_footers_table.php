<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('footers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lang_id')->constrained('languages')->onDelete('cascade');
            $table->json('company')->nullable(); // { title: string, links: [{ name: string, href: string }] }
            $table->json('support')->nullable(); // { title: string, links: [{ name: string, href: string }] }
            $table->json('categories')->nullable(); // { title: string, links: [{ name: string, href: string }] }
            $table->json('legal')->nullable(); // { title: string, links: [{ name: string, href: string }] }
            $table->json('features')->nullable(); // [{ title: string, description: string }]
            $table->string('company_description')->nullable();
            $table->string('contact_address')->nullable();
            $table->string('contact_phone')->nullable();
            $table->string('contact_email')->nullable();
            $table->string('social_facebook')->nullable();
            $table->string('social_instagram')->nullable();
            $table->string('social_twitter')->nullable();
            $table->string('social_youtube')->nullable();
            $table->string('bottom_copyright')->nullable();
            $table->json('badges')->nullable(); // [{ name: string }]
            $table->json('payment_methods')->nullable(); // [{ name: string, logo: string }]
            $table->string('status')->default('active');
            $table->integer('order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('footers');
    }
};