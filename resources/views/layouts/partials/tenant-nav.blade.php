@php
    // Menu admin studio, dikelompokkan. 'owner' = disembunyikan dari staf (rute tetap dijaga OwnerOnly).
    $user = Auth::user();
    $pendingReviews = \App\Models\ReviewDeletionRequest::withoutGlobalScopes()->where('tenant_id', $user->tenant_id)->pending()->count();
    $pendingW = $user->isStaff() ? 0 : ($user->tenant?->withdrawals()->withoutGlobalScopes()->where('status', 'pending')->count() ?? 0);
    $planLabel = $user->tenant?->subscriptionLabel() ?? ['text' => 'Free', 'color' => 'bg-base-200 text-base-content/60'];

    $icons = [
        'home'     => 'M4 11l8-6 8 6v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z',
        'list'     => 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
        'clock'    => 'M12 7.5V12l3 2M12 20.5a8.5 8.5 0 110-17 8.5 8.5 0 010 17z',
        'people'   => 'M9 11a3.2 3.2 0 100-6.4A3.2 3.2 0 009 11zM3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5M16 5.3a3 3 0 010 5.6M18 14.5c1.4.7 2.3 2.2 2.6 4.5',
        'chat'     => 'M4 5h16v11H9l-5 4z',
        'camera'   => 'M5.5 7h2.3l1.3-2h5.8l1.3 2h2.3a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2V9a2 2 0 012-2zM12 16a3.3 3.3 0 100-6.6 3.3 3.3 0 000 6.6z',
        'receipt'  => 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
        'chart'    => 'M4 19V9M10 19V5M16 19v-7M21 19H3',
        'wallet'   => 'M3 8a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 10h18M7 15h3',
        'studio'   => 'M4 20V9l8-5 8 5v11M9 20v-6h6v6',
        'team'     => 'M8.5 11a3 3 0 100-6 3 3 0 000 6zM15.5 11a3 3 0 100-6 3 3 0 000 6zM2.5 19c.7-3 3-4.8 6-4.8s5.3 1.8 6 4.8M14 14.4c.5-.1 1-.2 1.5-.2 3 0 5.3 1.8 6 4.8',
        'bookmark' => 'M6 4h12v16l-6-3.5L6 20z',
        'gear'     => 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
        'history'  => 'M4 12a8 8 0 108-8 8 8 0 00-6.3 3M4 4v3.5h3.5M12 8v4l2.5 1.5',
    ];

    $groups = [
        'Operasional' => [
            ['route' => 'tenant.dashboard',           'match' => 'tenant.dashboard',       'label' => __('nav.tenant.dashboard'),           'icon' => 'home', 'owner' => true],
            ['route' => 'tenant.bookings.index',      'match' => 'tenant.bookings.*',      'label' => __('nav.tenant.bookings.index'),      'icon' => 'list'],
            ['route' => 'tenant.booking-slots.index', 'match' => 'tenant.booking-slots.*', 'label' => __('nav.tenant.booking-slots.index'), 'icon' => 'clock'],
            ['route' => 'tenant.customers.index',     'match' => 'tenant.customers.*',     'label' => 'Pelanggan',                          'icon' => 'people'],
            ['route' => 'tenant.reviews.index',       'match' => 'tenant.reviews.*',       'label' => __('nav.tenant.reviews.index'),       'icon' => 'chat', 'badge' => $pendingReviews > 0 ? $pendingReviews : null],
        ],
        'Katalog' => [
            ['route' => 'tenant.packages.index',      'match' => 'tenant.packages.*',      'label' => __('nav.tenant.packages.index'),      'icon' => 'camera'],
        ],
        'Keuangan' => [
            ['route' => 'tenant.expenses.index',      'match' => 'tenant.expenses.*',      'label' => __('nav.tenant.expenses.index'),      'icon' => 'receipt', 'owner' => true],
            ['route' => 'tenant.analytics',           'match' => 'tenant.analytics*',      'label' => __('nav.analytics'),                  'icon' => 'chart',   'owner' => true],
            ['route' => 'tenant.withdrawals.index',   'match' => 'tenant.withdrawals.*',   'label' => 'Tarik Saldo',                        'icon' => 'wallet',  'owner' => true, 'badge' => $pendingW > 0 ? 'Diproses' : null],
        ],
        'Studio' => [
            ['route' => 'tenant.profile.edit',        'match' => 'tenant.profile.*',       'label' => __('nav.tenant.profile.edit'),        'icon' => 'studio'],
            ['route' => 'tenant.staff.index',         'match' => 'tenant.staff.*',         'label' => 'Staf',                               'icon' => 'team',     'owner' => true],
            ['route' => 'tenant.billing.index',       'match' => 'tenant.billing.*',       'label' => __('nav.tenant.billing.index'),       'icon' => 'bookmark', 'owner' => true, 'plan' => true],
            ['route' => 'tenant.settings',            'match' => 'tenant.settings*',       'label' => __('nav.settings'),                   'icon' => 'gear'],
            ['route' => 'tenant.login-activity',      'match' => 'tenant.login-activity',  'label' => __('nav.login_activity'),             'icon' => 'history',  'owner' => true],
        ],
    ];
@endphp

<nav class="px-3 pb-4" aria-label="Menu admin">
    @foreach ($groups as $groupName => $items)
        @php $visible = array_filter($items, fn ($i) => ! (($i['owner'] ?? false) && $user->isStaff())); @endphp
        @if (count($visible))
            <div class="px-3 pt-4 pb-1.5 text-[11.5px] font-semibold text-base-content/60">{{ $groupName }}</div>
            <ul class="space-y-0.5">
                @foreach ($visible as $item)
                    @php $active = request()->routeIs($item['match']); @endphp
                    <li>
                        <a href="{{ route($item['route']) }}"
                           @if ($active) aria-current="page" @endif
                           class="flex items-center gap-2.5 min-h-10 px-3 py-2 rounded-lg text-sm transition-colors {{ $active ? 'bg-primary/10 text-base-content font-semibold' : 'text-base-content/75 font-medium hover:bg-base-200 hover:text-base-content' }}">
                            <svg class="w-[18px] h-[18px] shrink-0 {{ $active ? 'text-primary' : '' }}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="{{ $icons[$item['icon']] }}"/></svg>
                            <span class="truncate">{{ $item['label'] }}</span>
                            @if (! empty($item['plan']))
                                <span class="ml-auto shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-bold {{ $planLabel['color'] }}">{{ $planLabel['text'] }}</span>
                            @elseif (! empty($item['badge']))
                                <span class="ml-auto px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-warning/20 text-base-content">{{ $item['badge'] }}</span>
                            @endif
                        </a>
                    </li>
                @endforeach
            </ul>
        @endif
    @endforeach
</nav>
