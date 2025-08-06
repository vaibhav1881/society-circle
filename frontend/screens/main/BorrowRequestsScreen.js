import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Card, useTheme, Chip, Button, ActivityIndicator, SegmentedButtons } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { borrowRequestsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { showMessage } from 'react-native-flash-message';
import moment from 'moment';

const BorrowRequestsScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Fetch borrow requests
  const {
    data: requestsData,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery(
    ['borrow-requests', selectedTab, selectedStatus],
    () => borrowRequestsAPI.getBorrowRequests({
      role: selectedTab === 'all' ? undefined : selectedTab,
      status: selectedStatus || undefined,
    }),
    {
      keepPreviousData: true,
    }
  );

  const requests = requestsData?.borrowRequests || [];

  // Mutations for request actions
  const approveMutation = useMutation(
    (requestId) => borrowRequestsAPI.approveRequest(requestId, {}),
    {
      onSuccess: () => {
        showMessage({
          message: 'Request approved successfully!',
          type: 'success',
        });
        queryClient.invalidateQueries(['borrow-requests']);
        queryClient.invalidateQueries(['items']);
      },
      onError: (error) => {
        showMessage({
          message: error.response?.data?.message || 'Failed to approve request',
          type: 'danger',
        });
      },
    }
  );

  const rejectMutation = useMutation(
    (requestId) => borrowRequestsAPI.rejectRequest(requestId, {}),
    {
      onSuccess: () => {
        showMessage({
          message: 'Request rejected',
          type: 'info',
        });
        queryClient.invalidateQueries(['borrow-requests']);
      },
      onError: (error) => {
        showMessage({
          message: error.response?.data?.message || 'Failed to reject request',
          type: 'danger',
        });
      },
    }
  );

  const pickupMutation = useMutation(
    (requestId) => borrowRequestsAPI.markPickup(requestId),
    {
      onSuccess: () => {
        showMessage({
          message: 'Pickup marked successfully!',
          type: 'success',
        });
        queryClient.invalidateQueries(['borrow-requests']);
      },
      onError: (error) => {
        showMessage({
          message: error.response?.data?.message || 'Failed to mark pickup',
          type: 'danger',
        });
      },
    }
  );

  const returnMutation = useMutation(
    (requestId) => borrowRequestsAPI.markReturn(requestId),
    {
      onSuccess: () => {
        showMessage({
          message: 'Return marked successfully!',
          type: 'success',
        });
        queryClient.invalidateQueries(['borrow-requests']);
        queryClient.invalidateQueries(['items']);
      },
      onError: (error) => {
        showMessage({
          message: error.response?.data?.message || 'Failed to mark return',
          type: 'danger',
        });
      },
    }
  );

  const cancelMutation = useMutation(
    (requestId) => borrowRequestsAPI.cancelRequest(requestId),
    {
      onSuccess: () => {
        showMessage({
          message: 'Request cancelled',
          type: 'info',
        });
        queryClient.invalidateQueries(['borrow-requests']);
        queryClient.invalidateQueries(['items']);
      },
      onError: (error) => {
        showMessage({
          message: error.response?.data?.message || 'Failed to cancel request',
          type: 'danger',
        });
      },
    }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return theme.colors.warning;
      case 'approved':
        return theme.colors.info;
      case 'active':
        return theme.colors.primary;
      case 'returned':
        return theme.colors.success;
      case 'rejected':
      case 'cancelled':
        return theme.colors.error;
      case 'overdue':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return 'schedule';
      case 'approved':
        return 'check-circle';
      case 'active':
        return 'swap-horiz';
      case 'returned':
        return 'assignment-turned-in';
      case 'rejected':
        return 'cancel';
      case 'cancelled':
        return 'close';
      case 'overdue':
        return 'warning';
      default:
        return 'help';
    }
  };

  const renderRequest = ({ item }) => {
    const isOwner = item.owner._id === user._id;
    const isBorrower = item.borrower._id === user._id;
    const canApprove = isOwner && item.status === 'pending';
    const canReject = isOwner && item.status === 'pending';
    const canPickup = isBorrower && item.status === 'approved';
    const canReturn = isBorrower && item.status === 'active';
    const canCancel = isBorrower && ['pending', 'approved'].includes(item.status);

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('BorrowRequestDetail', { requestId: item._id })}
        style={styles.requestContainer}
      >
        <Card style={[styles.requestCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <View style={styles.requestHeader}>
              <View style={styles.requestInfo}>
                <Text style={[styles.itemTitle, { color: theme.colors.text }]}>
                  {item.item.title}
                </Text>
                <View style={styles.requestMeta}>
                  <Chip
                    mode="outlined"
                    textStyle={{ fontSize: 12 }}
                    style={[
                      styles.statusChip,
                      { borderColor: getStatusColor(item.status) }
                    ]}
                  >
                    {item.status}
                  </Chip>
                  <Text style={[styles.requestDate, { color: theme.colors.textSecondary }]}>
                    {moment(item.requestDate).format('MMM DD, YYYY')}
                  </Text>
                </View>
              </View>
              <MaterialIcons
                name={getStatusIcon(item.status)}
                size={24}
                color={getStatusColor(item.status)}
              />
            </View>

            <View style={styles.userInfo}>
              <MaterialIcons name="person" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.userText, { color: theme.colors.textSecondary }]}>
                {isOwner ? 'Requested by' : 'Owner'}: {isOwner ? item.borrower.firstName : item.owner.firstName} {isOwner ? item.borrower.lastName : item.owner.lastName} (Apt {isOwner ? item.borrower.apartmentNumber : item.owner.apartmentNumber})
              </Text>
            </View>

            {item.message && (
              <View style={styles.messageContainer}>
                <Text style={[styles.messageLabel, { color: theme.colors.textSecondary }]}>
                  Message:
                </Text>
                <Text style={[styles.messageText, { color: theme.colors.text }]}>
                  {item.message}
                </Text>
              </View>
            )}

            {item.expectedReturnDate && (
              <View style={styles.dateInfo}>
                <MaterialIcons name="event" size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
                  Return by: {moment(item.expectedReturnDate).format('MMM DD, YYYY')}
                </Text>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              {canApprove && (
                <Button
                  mode="contained"
                  onPress={() => approveMutation.mutate(item._id)}
                  loading={approveMutation.isLoading}
                  disabled={approveMutation.isLoading}
                  style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
                  labelStyle={styles.actionButtonLabel}
                >
                  Approve
                </Button>
              )}
              {canReject && (
                <Button
                  mode="outlined"
                  onPress={() => rejectMutation.mutate(item._id)}
                  loading={rejectMutation.isLoading}
                  disabled={rejectMutation.isLoading}
                  style={[styles.actionButton, { borderColor: theme.colors.error }]}
                  labelStyle={[styles.actionButtonLabel, { color: theme.colors.error }]}
                >
                  Reject
                </Button>
              )}
              {canPickup && (
                <Button
                  mode="contained"
                  onPress={() => pickupMutation.mutate(item._id)}
                  loading={pickupMutation.isLoading}
                  disabled={pickupMutation.isLoading}
                  style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
                  labelStyle={styles.actionButtonLabel}
                >
                  Mark Pickup
                </Button>
              )}
              {canReturn && (
                <Button
                  mode="contained"
                  onPress={() => returnMutation.mutate(item._id)}
                  loading={returnMutation.isLoading}
                  disabled={returnMutation.isLoading}
                  style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
                  labelStyle={styles.actionButtonLabel}
                >
                  Mark Return
                </Button>
              )}
              {canCancel && (
                <Button
                  mode="outlined"
                  onPress={() => cancelMutation.mutate(item._id)}
                  loading={cancelMutation.isLoading}
                  disabled={cancelMutation.isLoading}
                  style={[styles.actionButton, { borderColor: theme.colors.warning }]}
                  labelStyle={[styles.actionButtonLabel, { color: theme.colors.warning }]}
                >
                  Cancel
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="swap-horiz" size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
        No requests found
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        {selectedTab === 'borrower' ? 'You haven\'t requested any items yet' :
         selectedTab === 'owner' ? 'No one has requested your items yet' :
         'No borrow requests to show'}
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <SegmentedButtons
        value={selectedTab}
        onValueChange={setSelectedTab}
        buttons={[
          { value: 'all', label: 'All' },
          { value: 'borrower', label: 'My Requests' },
          { value: 'owner', label: 'Incoming' },
        ]}
        style={styles.tabButtons}
      />

      <View style={styles.filterSection}>
        <Text style={[styles.filterTitle, { color: theme.colors.text }]}>
          Filter by Status
        </Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { label: 'All', value: '' },
            { label: 'Pending', value: 'pending' },
            { label: 'Approved', value: 'approved' },
            { label: 'Active', value: 'active' },
            { label: 'Returned', value: 'returned' },
            { label: 'Overdue', value: 'overdue' },
          ]}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <Chip
              mode={selectedStatus === item.value ? 'flat' : 'outlined'}
              selected={selectedStatus === item.value}
              onPress={() => setSelectedStatus(selectedStatus === item.value ? '' : item.value)}
              style={[
                styles.filterChip,
                selectedStatus === item.value && { backgroundColor: theme.colors.primary }
              ]}
              textStyle={{
                color: selectedStatus === item.value ? theme.colors.surface : theme.colors.text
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
      message: 'Failed to load requests',
      type: 'danger',
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={requests}
        renderItem={renderRequest}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    paddingBottom: 20,
  },
  header: {
    padding: 16,
  },
  tabButtons: {
    marginBottom: 16,
  },
  filterSection: {
    marginBottom: 16,
  },
  filterTitle: {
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
  requestContainer: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  requestCard: {
    elevation: 2,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  requestMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusChip: {
    height: 24,
  },
  requestDate: {
    fontSize: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  userText: {
    fontSize: 14,
    marginLeft: 4,
  },
  messageContainer: {
    marginBottom: 8,
  },
  messageLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 14,
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  actionButtonLabel: {
    fontSize: 12,
    fontWeight: '600',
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
});

export default BorrowRequestsScreen; 