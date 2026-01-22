<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->string('payment_method')->default('paypal');
            $table->string('payment_id')->nullable()->index();
            $table->string('transaction_id')->nullable()->index();
            $table->string('payer_id')->nullable();
            $table->string('payer_email')->nullable();
            $table->decimal('amount', 15, 2);
            $table->string('currency')->default('USD');
            $table->enum('status', ['pending', 'completed', 'failed', 'refunded', 'cancelled'])->default('pending');
            $table->json('payment_info')->nullable();
            $table->timestamps();
            
            $table->index(['order_id', 'status']);
            $table->index(['payment_id', 'payer_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('payments');
    }
};