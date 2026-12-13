<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderLookupValidationTest extends TestCase
{
    use RefreshDatabase;

    public function test_overlong_query_is_rejected_with_422(): void
    {
        $this->getJson('/api/pesanan?query='.str_repeat('a', 101))->assertStatus(422);
    }
}
