import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  View,
} from "react-native";

import AppInput from "@/components/common/AppInput";
import { Text } from "@/components/ui/text";
import { CARD_SHADOW, COLORS } from "@/constants/theme";

import { useAddressSearch } from "../hooks/useAddressSearch";
import { ADDRESS_SEARCH_MIN_CHARS } from "../savedAddresses.constants";
import type { AddressSearchItem } from "../savedAddresses.types";

type AddressSearchBarProps = {
  header?: ReactNode;
  topPadding: number;
  query: string;
  isOpen: boolean;
  isEditable?: boolean;
  onChangeQuery: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onSelectItem: (item: AddressSearchItem) => void;
};

const keyExtractor = (item: AddressSearchItem) => item.id;

function ResultSeparator() {
  return <View className="h-px bg-border" />;
}

export function AddressSearchBar({
  header,
  topPadding,
  query,
  isOpen,
  isEditable = true,
  onChangeQuery,
  onFocus,
  onBlur,
  onSelectItem,
}: AddressSearchBarProps) {
  const trimmedQuery = query.trim();
  const canSearch = trimmedQuery.length >= ADDRESS_SEARCH_MIN_CHARS;
  const search = useAddressSearch(query);

  const items = search.data ?? [];
  const showDropdown = isOpen && canSearch;
  const isSearching = search.isPending || search.isFetching;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 top-0 z-20"
    >
      <View
        className="gap-3 border-b border-border bg-background px-4 pb-3"
        style={{ paddingTop: topPadding }}
      >
        {header}

        <View className="relative justify-center">
          <AppInput
            placeholder="Поиск: улица, дом"
            value={query}
            onChangeText={onChangeQuery}
            onFocus={onFocus}
            onBlur={onBlur}
            editable={isEditable}
            className={query.length > 0 ? "pr-8" : undefined}
          />
          {query.length > 0 && isEditable && (
            <Pressable
              onPress={() => onChangeQuery("")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Очистить поиск"
              className="absolute right-3 h-7 w-7 items-center justify-center rounded-full"
            >
              <Ionicons name="close-circle" size={18} color="#737373" />
            </Pressable>
          )}
        </View>
      </View>

      {showDropdown && (
        <View pointerEvents="box-none" className="px-4 pt-2">
          <View
            style={CARD_SHADOW}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            {search.isError ? (
              <Text className="p-4 text-sm text-destructive">
                {search.error.message}
              </Text>
            ) : isSearching && items.length === 0 ? (
              <View className="flex-row items-center justify-center gap-2 p-4">
                <ActivityIndicator size="small" color={COLORS.brand[600]} />
                <Text className="text-sm text-muted-foreground">Поиск...</Text>
              </View>
            ) : items.length === 0 ? (
              <Text className="p-4 text-center text-sm text-muted-foreground">
                Ничего не найдено — отметьте точку на карте
              </Text>
            ) : (
              <FlatList
                data={items}
                keyExtractor={keyExtractor}
                keyboardShouldPersistTaps="handled"
                ItemSeparatorComponent={ResultSeparator}
                style={{ maxHeight: 220 }}
                ListHeaderComponent={
                  search.isFetching ? (
                    <View className="flex-row items-center gap-2 border-b border-border px-4 py-2">
                      <ActivityIndicator
                        size="small"
                        color={COLORS.brand[600]}
                      />
                      <Text className="text-xs text-muted-foreground">
                        Обновляем результаты...
                      </Text>
                    </View>
                  ) : undefined
                }
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => onSelectItem(item)}
                    className="flex-row items-center gap-2.5 px-4 py-3 active:bg-muted"
                  >
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={COLORS.brand[700]}
                    />
                    <Text className="flex-1 text-sm text-foreground">
                      {item.street}, {item.houseNumber}
                    </Text>
                  </Pressable>
                )}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}
