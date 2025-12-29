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
        Schema::create('vouchers', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->string('image')->nullable();
            $table->string('type'); // e.g., 'percentage', 'fixed'
            $table->decimal('discount', 8, 2); // e.g., 10.00 for 10% or $10
            $table->decimal('minmoney', 8, 2)->nullable(); // Minimum order amount
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamp('createdate')->useCurrent();
            $table->timestamp('updatedate')->useCurrent()->useCurrentOnUpdate();
            $table->timestamp('enddate')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vouchers');
    }
};