export type ItemWithId = {
  id: string;
};

export type UseAppendedListAnimationOptions<T extends ItemWithId> = {
  items: T[];
  signature: string;
  enabled?: boolean;
  maxAnimatedItems?: number;
  onAppend: (itemIds: string[]) => void;
};
