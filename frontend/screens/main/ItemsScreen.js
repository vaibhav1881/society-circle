import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Card, useTheme, Searchbar, Chip, FAB, ActivityIndicator } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useQuery } from 'react-query';
import { itemsAPI } from '../../services/api';
import { showMessage } from 'react-native-flash-message';

const ItemsScreen = ({ navigation }) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState('');

  // Fetch items
  const {
    data: itemsData,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery(
    ['items', searchQuery, selectedCategory, selectedAvailability],
    () => itemsAPI.getItems({
      search: searchQuery || undefined,
      category: selectedCategory || undefined,
      availability: selectedAvailability || undefined,
    }),
    {
      keepPreviousData: true,
    }
  );

  // Fetch categories
  const { data: categoriesData } = useQuery(
    'categories',
    () => itemsAPI.getCategories(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const categories = categoriesData?.categories || [];
  const items = itemsData?.items || [];
  const totalPages = itemsData?.totalPages || 0;
  const currentPage = itemsData?.currentPage || 1;

  const availabilityOptions = [
    { label: 'All', value: '' },
    { label: 'Available', value: 'available' },
    { label: 'Borrowed', value: 'borrowed' },
  ];

  const getCategoryColor = (category) => {
    const colors = {
      tools: theme.colors.community,
      electronics: theme.colors.info,
      books: theme.colors.primary,
      sports: theme.colors.success,
      kitchen: theme.colors.warning,
      furniture: theme.colors.timebank,
      clothing: theme.colors.events,
      toys: theme.colors.accent,
      garden: theme.colors.skills,
      other: theme.colors.textSecondary,
    };
    return colors[category] || theme.colors.textSecondary;
  };

  const getAvailabilityColor = (availability) => {
    switch (availability) {
      case 'available':
        return theme.colors.success;
      case 'borrowed':
        return theme.colors.warning;
      default:
        return theme.colors.textSecondary;
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('ItemDetail', { itemId: item._id })}
      style={styles.itemContainer}
    >
      <Card style={[styles.itemCard, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <View style={styles.itemHeader}>
            <View style={styles.itemTitleSection}>
              <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                {item.title}
              </Text>
              <View style={styles.itemMeta}>
                <Chip
                  mode="outlined"
                  textStyle={{ fontSize: 12 }}
                  style={[
                    styles.categoryChip,
                    { borderColor: getCategoryColor(item.category) }
                  ]}
                >
                  {item.category}
                </Chip>
                <Chip
                  mode="outlined"
                  textStyle={{ fontSize: 12 }}
                  style={[
                    styles.availabilityChip,
                    { borderColor: getAvailabilityColor(item.availability) }
                  ]}
                >
                  {item.availability}
                </Chip>
              </View>
            </View>
            {item.images && item.images.length > 0 && (
              <View style={styles.itemImage}>
                <MaterialIcons name="image" size={40} color={theme.colors.textSecondary} />
              </View>
            )}
          </View>

          <Text
            style={[styles.itemDescription, { color: theme.colors.textSecondary }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>

          <View style={styles.itemFooter}>
            <View style={styles.ownerInfo}>
              <MaterialIcons name="person" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.ownerText, { color: theme.colors.textSecondary }]}>
                {item.owner?.firstName} {item.owner?.lastName} (Apt {item.owner?.apartmentNumber})
              </Text>
            </View>
            <View style={styles.itemStats}>
              <MaterialIcons name="star" size={16} color={theme.colors.accent} />
              <Text style={[styles.ratingText, { color: theme.colors.textSecondary }]}>
                {item.averageRating?.toFixed(1) || '0.0'} ({item.totalRatings || 0})
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="inventory" size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
        No items found
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        {searchQuery || selectedCategory || selectedAvailability
          ? 'Try adjusting your search or filters'
          : 'Be the first to share an item with your neighbors!'}
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Search Bar */}
      <Searchbar
        placeholder="Search items..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}
        iconColor={theme.colors.textSecondary}
      />

      {/* Category Filters */}
      <View style={styles.filtersSection}>
        <Text style={[styles.filtersTitle, { color: theme.colors.text }]}>
          Categories
        </Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ label: 'All', value: '' }, ...categories.map(cat => ({ label: cat, value: cat }))]}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <Chip
              mode={selectedCategory === item.value ? 'flat' : 'outlined'}
              selected={selectedCategory === item.value}
              onPress={() => setSelectedCategory(selectedCategory === item.value ? '' : item.value)}
              style={[
                styles.filterChip,
                selectedCategory === item.value && { backgroundColor: theme.colors.primary }
              ]}
              textStyle={{
                color: selectedCategory === item.value ? theme.colors.surface : theme.colors.text
              }}
            >
              {item.label}
            </Chip>
          )}
          contentContainerStyle={styles.filtersContainer}
        />
      </View>

      {/* Availability Filters */}
      <View style={styles.filtersSection}>
        <Text style={[styles.filtersTitle, { color: theme.colors.text }]}>
          Availability
        </Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={availabilityOptions}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <Chip
              mode={selectedAvailability === item.value ? 'flat' : 'outlined'}
              selected={selectedAvailability === item.value}
              onPress={() => setSelectedAvailability(selectedAvailability === item.value ? '' : item.value)}
              style={[
                styles.filterChip,
                selectedAvailability === item.value && { backgroundColor: theme.colors.primary }
              ]}
              textStyle={{
                color: selectedAvailability === item.value ? theme.colors.surface : theme.colors.text
              }}
            >
              {item.label}
            </Chip>
          )}
          contentContainerStyle={styles.filtersContainer}
        />
      </View>
    </View>
  );

  if (error) {
    showMessage({
      message: 'Failed to load items',
      type: 'danger',
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmptyState : null}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[theme.colors.primary]}
          />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      )}

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('CreateItem')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    paddingBottom: 80,
  },
  header: {
    padding: 16,
  },
  searchBar: {
    marginBottom: 16,
    elevation: 2,
  },
  filtersSection: {
    marginBottom: 16,
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  filtersContainer: {
    paddingRight: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  itemContainer: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  itemCard: {
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemTitleSection: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    height: 24,
  },
  availabilityChip: {
    height: 24,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ownerText: {
    fontSize: 12,
    marginLeft: 4,
  },
  itemStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default ItemsScreen; 