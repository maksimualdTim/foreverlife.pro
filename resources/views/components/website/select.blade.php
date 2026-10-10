@props(['id', 'name', 'label', 'value' => '', 'options'])
<div class="catalog-field" data-select>
    <label id="{{ $id }}-label" for="{{ $id }}">
        {{ $label }}
    </label>
    <select id="{{ $id }}" name="{{ $name }}" class="catalog-input" data-native-select>
        @foreach ($options as $optionValue => $optionLabel)
            <option
                value="{{ $optionValue }}"
                @selected($value === $optionValue)
            >
                {{ $optionLabel }}
            </option>
        @endforeach
    </select>
    <div class="custom-select" data-select-ui hidden>
        <button
            type="button"
            class="catalog-input select-trigger"
            role="combobox"
            aria-expanded="false"
            aria-haspopup="listbox"
            aria-controls="{{ $id }}-options"
            aria-labelledby="{{ $id }}-label {{ $id }}-value"
            data-select-trigger
        >
            <span id="{{ $id }}-value" data-select-value>
                {{ $options[$value] }}
            </span>
            <x-website.icon name="chevron-down"/>
        </button>
        <div
            id="{{ $id }}-options"
            class="select-options"
            role="listbox"
            aria-labelledby="{{ $id }}-label"
            data-select-options
            hidden
        >
            @foreach ($options as $optionValue => $optionLabel)
                <button
                    type="button"
                    id="{{ $id }}-option-{{ $loop->index }}"
                    class="select-option"
                    role="option"
                    aria-selected="{{ $value === $optionValue ? 'true' : 'false' }}"
                    tabindex="-1"
                    data-select-option="{{ $optionValue }}"
                >
                    <span>
                        {{ $optionLabel }}
                    </span>
                    <x-website.icon name="check"/>
                </button>
            @endforeach
        </div>
    </div>
</div>
