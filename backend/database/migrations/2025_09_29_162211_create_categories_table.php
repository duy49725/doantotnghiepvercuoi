<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lang_id')->nullable()->constrained('languages')->onDelete('set null');
            $table->foreignId('parentid')->nullable()->constrained('categories')->onDelete('cascade');
            $table->string('parentsid')->nullable();
            $table->string('name')->unique();
            $table->text('desc')->nullable();
            $table->text('content')->nullable();
            $table->string('seotitle')->nullable();
            $table->text('seodesc')->nullable();
            $table->string('url')->nullable();
            $table->string('image')->nullable();
            $table->text('attribute')->nullable();
            $table->integer('order')->default(0);
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamps();
        });
    }  

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};