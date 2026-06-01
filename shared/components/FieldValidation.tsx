import React, { useMemo } from 'react';
import { View, Text, TextInput } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from '@/shared/components/FieldValidation.styles';
import type { ValidatedTextInputProps } from '@/shared/types/FieldValidation';

export function ValidatedTextInput({
  error,
  label,
  style,
  containerStyle,
  inputRef,
  onChangeText,
  keyboardType,
  ...props
}: ValidatedTextInputProps) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleTextChange = (text: string) => {
    let processedText = text;

    if (keyboardType === 'numeric') {
      processedText = text.replace(/[^0-9.]/g, '');
      const parts = processedText.split('.');
      if (parts.length > 2) {
        processedText = parts[0] + '.' + parts.slice(1).join('');
      }
      const beforeDecimal = parts[0] ?? '';
      const afterDecimal = parts[1] || '';
      if (beforeDecimal.length > 9) {
        processedText = beforeDecimal.substring(0, 9) + (afterDecimal ? '.' + afterDecimal : '');
      }
    } else if (text.length > 100) {
      processedText = text.substring(0, 97) + '...';
    }

    onChangeText?.(processedText);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        ref={inputRef}
        style={[styles.input, error && styles.inputError, style]}
        numberOfLines={1}
        maxLength={keyboardType === 'numeric' ? 12 : 103} // 9 digits + decimal + 2 decimal places, or 100 chars + "..."
        textBreakStrategy="simple"
        keyboardType={keyboardType}
        onChangeText={handleTextChange}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}
