import { acePresets } from './ace-presets.js';
export const aceOptions = Object.freeze({
  palette: Object.freeze({ default: 'По системе', ...Object.fromEntries(acePresets.map(theme => [theme.id, theme.name])),
    indigo: 'Индиго', amber: 'Янтарная' }),
  typography: Object.freeze({ system: 'Medeo Sans', serif: 'Medeo Serif', mono: 'Medeo Mono' }),
  textSize: Object.freeze({ standard: 'Обычный', large: 'Крупный' }),
  corners: Object.freeze({ standard: 'Обычные', square: 'Прямые', rounded: 'Мягкие' }),
  density: Object.freeze({ standard: 'Обычная', compact: 'Компактная' }),
  direction: Object.freeze({ system: 'Как на устройстве', ltr: 'Слева направо', rtl: 'Справа налево' }),
  iconStyle: Object.freeze({ outline: 'Контур', fill: 'Заливка' }),
  iconSet: Object.freeze({ standard: 'Обычный', angular: 'Угловатый' }),
  iconSize: Object.freeze({ standard: 'Обычная', large: 'Крупная' }),
  iconWeight: Object.freeze({ standard: 'Обычная', heavy: 'Толстая' }),
  iconColor: Object.freeze({ standard: 'Как текст', accent: 'Акцент темы' }),
  avatarShape: Object.freeze({ system: 'Как в интерфейсе', round: 'Круглая', rounded: 'Скруглённая' }),
  presenceStyle: Object.freeze({ dot: 'Точка', ring: 'Кольцо' }),
  motion: Object.freeze({ system: 'Системная', reduced: 'Меньше движения' })
});

export function resolveAce(...layers) {
  const tokens = { palette: 'default', typography: 'system', textSize: 'standard', corners: 'standard', density: 'standard', motion: 'system', direction: 'system',
    iconStyle: 'outline', iconSet: 'standard', iconSize: 'standard', iconWeight: 'standard', iconColor: 'standard',
    avatarShape: 'system', presenceStyle: 'dot' };
  for (const layer of layers) {
    if (layer?.version !== 1 || typeof layer.tokens !== 'object' || !layer.tokens) continue;
    for (const [name, options] of Object.entries(aceOptions)) {
      if (!Object.hasOwn(layer.tokens, name)) continue;
      const value = layer.tokens[name];
      if (typeof value === 'string' && Object.hasOwn(options, value)) tokens[name] = value;
    }
  }
  return tokens;
}

