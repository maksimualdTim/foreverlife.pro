<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('office/orders/index', ['orders' => Order::where('user_id', $request->user()->id)->orderByDesc('id')->paginate(20), 'isAdmin' => false]);
    }

    public function show(Request $request, Order $order): Response
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        return Inertia::render('office/orders/show', ['order' => $order->load('items'), 'isAdmin' => false]);
    }
}
