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
        Schema::create('orders', function (Blueprint $table) {
            $table->id('id');
            $table->foreignId('author')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('shippingaddress_id')->nullable()->constrained('shipping_addresses')->onDelete('set null');
            $table->decimal('discount_price', 8, 2)->nullable()->default(0);
            $table->string('voucher_code', 50)->nullable();
            $table->decimal('discount_percent', 5, 2)->nullable()->default(0);
            $table->decimal('total_price', 8, 2)->default(0);
            $table->decimal('discount_total_price', 8, 2)->nullable()->default(0);
            $table->timestamp('createdate')->useCurrent();
            $table->timestamp('updatedate')->nullable()->useCurrentOnUpdate();
            $table->timestamp('enddate')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->foreignId('language_id')->nullable()->constrained('languages')->onDelete('set null');

            // Khóa ngoại với bảng vouchers
            $table->foreign('voucher_code')->references('code')->on('vouchers')->onDelete('set null');

            // Chỉ số
            $table->index('voucher_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};