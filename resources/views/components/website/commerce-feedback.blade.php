@if (session('success'))
    <div class="shopping-notice" role="status">{{ session('success') }}</div>
@endif
@if ($errors->any())
    <div class="shopping-notice shopping-error" role="alert">
        @foreach ($errors->all() as $error)<p>{{ $error }}</p>@endforeach
    </div>
@endif
