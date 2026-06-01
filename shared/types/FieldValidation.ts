import type { Ref } from 'react';
import type { StyleProp, TextInput, TextInputProps, ViewStyle } from 'react-native';

export interface ValidatedTextInputProps extends TextInputProps {
  error?: string;
  label?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputRef?: Ref<TextInput>;
}
