<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderLookupThrottleTest extends TestCase
{
    use RefreshDatabase;

    public function test_lookup_is_rate_limited_per_client(): void
    {
        for ($i = 0; $i < 30; $i++) {
            $this->getJson('/api/pesanan?query=tidak-ada-'.$i)->assertStatus(404);
        }

        $this->getJson('/api/pesanan?query=tidak-ada-x')->assertStatus(429);
    }

    public function test_overlong_query_is_rejected_with_422(): void
    {
        $this->getJson('/api/pesanan?query='.str_repeat('a', 101))->assertStatus(422);
    }
}
