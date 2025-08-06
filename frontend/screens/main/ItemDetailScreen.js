import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, useTheme, Button, Chip, Divider, Modal, Portal, TextInput } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { itemsAPI, borrowRequestsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { showMessage } from 'react-native-flash-message';

const ItemDetailScreen = ({ route, navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { itemId } = route.params;

  const [borrowModalVisible, setBorrowModalVisible] = useState(false);
  const [borrowDuration, setBorrowDuration] = useState('7');
  const [borrowMessage, setBorrowMessage] = useState('');

  // Fetch item details
  const {
    data: itemData,
    isLoading,
    error,
  } = useQuery(
    ['item', itemId],
    () => itemsAPI.getItem(itemId),
    {
      enabled: !!itemId,
    }
  );

  const item = itemData?.item;

  // Borrow request mutation
  const borrowMutation = useMutation(
    (data) => borrowRequestsAPI.createBorrowRequest(itemId, data),
    {
      onSuccess: () => {
        showMessage({
          message: 'Borrow request sent successfully!',
          type: 'success',
        });
        setBorrowModalVisible(false);
        setBorrowDuration('7');
        setBorrowMessage('');
        queryClient.invalidateQueries(['items']);
        queryClient.invalidateQueries(['borrow-requests']);
      },
      onError: (error) => {
        showMessage({
          message: error.response?.data?.message || 'Failed to send request',
          type: 'danger',
        });
      },
    }
  );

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

  const getConditionColor = (condition) => {
    switch (condition) {
      case 'new':
        return theme.colors.success;
      case 'like-new':
        return theme.colors.info;
      case 'good':
        return theme.colors.primary;
      case 'fair':
        return theme.colors.warning;
      case 'poor':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const handleBorrowRequest = () => {
    if (!borrowDuration || parseInt(borrowDuration) < 1) {
      showMessage({
        message: 'Please enter a valid borrow duration',
        type: 'warning',
      });
      return;
    }

    const requestData = {
      borrowDuration: parseInt(borrowDuration),
      message: borrowMessage.trim() || undefined,
    };

    borrowMutation.mutate(requestData);
  };

  const isOwner = item?.owner?._id === user?._id;
  const isAvailable = item?.availability === 'available';

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading...</Text>
      </View>
    );
  }

  if (error || !item) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.colors.background }]}>
        <MaterialIcons name="error" size={64} color={theme.colors.error} />
        <Text style={[styles.errorTitle, { color: theme.colors.text }]}>
          Item not found
        </Text>
        <Text style={[styles.errorSubtitle, { color: theme.colors.textSecondary }]}>
          The item you're looking for doesn't exist or has been removed.
        </Text>
        <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 16 }}
        >
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Item Images */}
        {item.images && item.images.length > 0 ? (
          <View style={styles.imageContainer}>
            <MaterialIcons name="image" size={80} color={theme.colors.textSecondary} />
            <Text style={[styles.imageText, { color: theme.colors.textSecondary }]}>
              {item.images.length} photo{item.images.length > 1 ? 's' : ''}
            </Text>
          </View>
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: theme.colors.surface }]}>
            <MaterialIcons name="inventory" size={80} color={theme.colors.textSecondary} />
            <Text style={[styles.imageText, { color: theme.colors.textSecondary }]}>
              No photos available
            </Text>
          </View>
        )}

        {/* Item Details */}
        <Card style={[styles.detailCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <View style={styles.itemHeader}>
              <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                {item.title}
              </Text>
              <View style={styles.itemMeta}>
                <Chip
                  mode="outlined"
                  style={[
                    styles.categoryChip,
                    { borderColor: getCategoryColor(item.category) }
                  ]}
                >
                  {item.category}
                </Chip>
                <Chip
                  mode="outlined"
                  style={[
                    styles.availabilityChip,
                    { borderColor: getAvailabilityColor(item.availability) }
                  ]}
                >
                  {item.availability}
                </Chip>
              </View>
            </View>

            <Text style={[styles.itemDescription, { color: theme.colors.textSecondary }]}>
              {item.description}
            </Text>

            <Divider style={styles.divider} />

            {/* Item Stats */}
            <View style={styles.itemStats}>
              <View style={styles.statItem}>
                <MaterialIcons name="star" size={20} color={theme.colors.accent} />
                <Text style={[styles.statText, { color: theme.colors.text }]}>
                  {item.averageRating?.toFixed(1) || '0.0'} ({item.totalRatings || 0} ratings)
                </Text>
              </View>
              <View style={styles.statItem}>
                <MaterialIcons name="swap-horiz" size={20} color={theme.colors.primary} />
                <Text style={[styles.statText, { color: theme.colors.text }]}>
                  {item.totalBorrows || 0} borrows
                </Text>
              </View>
              <View style={styles.statItem}>
                <MaterialIcons name="build" size={20} color={getConditionColor(item.condition)} />
                <Text style={[styles.statText, { color: theme.colors.text }]}>
                  {item.condition} condition
                </Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            {/* Owner Information */}
            <View style={styles.ownerSection}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Owner
              </Text>
              <View style={styles.ownerInfo}>
                <MaterialIcons name="person" size={24} color={theme.colors.primary} />
                <View style={styles.ownerDetails}>
                  <Text style={[styles.ownerName, { color: theme.colors.text }]}>
                    {item.owner?.firstName} {item.owner?.lastName}
                  </Text>
                  <Text style={[styles.ownerApartment, { color: theme.colors.textSecondary }]}>
                    Apartment {item.owner?.apartmentNumber}
                  </Text>
                  {item.owner?.bio && (
                    <Text style={[styles.ownerBio, { color: theme.colors.textSecondary }]}>
                      {item.owner.bio}
                    </Text>
                  )}
                </View>
              </View>
            </View>

            {/* Pickup & Return Instructions */}
            {(item.pickupInstructions || item.returnInstructions) && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.instructionsSection}>
                  <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                    Instructions
                  </Text>
                  {item.pickupInstructions && (
                    <View style={styles.instructionItem}>
                      <MaterialIcons name="location-on" size={20} color={theme.colors.success} />
                      <Text style={[styles.instructionText, { color: theme.colors.textSecondary }]}>
                        {item.pickupInstructions}
                      </Text>
                    </View>
                  )}
                  {item.returnInstructions && (
                    <View style={styles.instructionItem}>
                      <MaterialIcons name="assignment-return" size={20} color={theme.colors.warning} />
                      <Text style={[styles.instructionText, { color: theme.colors.textSecondary }]}>
                        {item.returnInstructions}
                      </Text>
                    </View>
                  )}
                </View>
              </>
            )}

            {/* Deposit Information */}
            {item.requiresDeposit && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.depositSection}>
                  <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                    Deposit Required
                  </Text>
                  <Text style={[styles.depositAmount, { color: theme.colors.warning }]}>
                    ₹{item.depositAmount}
                  </Text>
                  <Text style={[styles.depositNote, { color: theme.colors.textSecondary }]}>
                    A deposit is required when borrowing this item
                  </Text>
                </View>
              </>
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Action Button */}
      {!isOwner && (
        <View style={[styles.actionContainer, { backgroundColor: theme.colors.surface }]}>
          <Button
            mode="contained"
            onPress={() => setBorrowModalVisible(true)}
            disabled={!isAvailable || borrowMutation.isLoading}
            loading={borrowMutation.isLoading}
            style={[
              styles.borrowButton,
              { backgroundColor: isAvailable ? theme.colors.primary : theme.colors.textDisabled }
            ]}
            labelStyle={styles.borrowButtonLabel}
          >
            {isAvailable ? 'Request to Borrow' : 'Currently Borrowed'}
          </Button>
        </View>
      )}

      {/* Borrow Request Modal */}
      <Portal>
        <Modal
          visible={borrowModalVisible}
          onDismiss={() => setBorrowModalVisible(false)}
          contentContainerStyle={[
            styles.modalContainer,
            { backgroundColor: theme.colors.surface }
          ]}
        >
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
            Request to Borrow
          </Text>
          <Text style={[styles.modalSubtitle, { color: theme.colors.textSecondary }]}>
            {item.title}
          </Text>

          <TextInput
            label="Borrow Duration (days)"
            value={borrowDuration}
            onChangeText={setBorrowDuration}
            mode="outlined"
            keyboardType="numeric"
            style={styles.modalInput}
          />

          <TextInput
            label="Message to Owner (optional)"
            value={borrowMessage}
            onChangeText={setBorrowMessage}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.modalInput}
            placeholder="Tell the owner why you need this item..."
          />

          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => setBorrowModalVisible(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleBorrowRequest}
              loading={borrowMutation.isLoading}
              disabled={borrowMutation.isLoading}
              style={[styles.modalButton, { backgroundColor: theme.colors.primary }]}
            >
              Send Request
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  imageContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  imagePlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageText: {
    fontSize: 14,
    marginTop: 8,
  },
  detailCard: {
    margin: 16,
    elevation: 2,
  },
  itemHeader: {
    marginBottom: 16,
  },
  itemTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  itemMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    marginRight: 8,
  },
  availabilityChip: {
    marginRight: 8,
  },
  itemDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  divider: {
    marginVertical: 16,
  },
  itemStats: {
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  ownerSection: {
    marginBottom: 8,
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  ownerDetails: {
    marginLeft: 12,
    flex: 1,
  },
  ownerName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  ownerApartment: {
    fontSize: 14,
    marginBottom: 4,
  },
  ownerBio: {
    fontSize: 14,
    lineHeight: 20,
  },
  instructionsSection: {
    marginBottom: 8,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
    flex: 1,
  },
  depositSection: {
    marginBottom: 8,
  },
  depositAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  depositNote: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    elevation: 8,
  },
  borrowButton: {
    paddingVertical: 8,
  },
  borrowButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  modalInput: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});

export default ItemDetailScreen; 