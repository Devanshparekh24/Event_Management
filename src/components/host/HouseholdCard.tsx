import {
  AlertCircle,
  BadgeCheck,
  Pencil,
  Trash2,
  User,
  Users,
} from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import type { Household, InvitationType } from '@/types/models';

const INVITATION_TONE: Record<InvitationType, BadgeTone> = {
  Family: 'gold',
  Friend: 'indigo',
  Other: 'neutral',
};

export interface HouseholdCardProps {
  household: Household;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function HouseholdCard({
  household,
  onEdit,
  onDelete,
}: HouseholdCardProps) {
  const { isDark } = useThemeControl();
  const mode = household.guestType || 'FAMILY_GROUP';
  const isIndividual = mode === 'INDIVIDUAL';
  const isFriendGroup = mode === 'FRIEND_GROUP';
  const verifiedCount = household.members.filter(
    (m) => m.idMasked && m.idMasked !== 'Not Req.',
  ).length;
  const invType: InvitationType = household.invitationType || 'Family';
  const invLabel =
    invType === 'Other' && household.invitationNote
      ? `Other • ${household.invitationNote}`
      : invType;

  const modeBadgeLabel = isIndividual
    ? `Individual • ${household.paxCount} Pax`
    : isFriendGroup
      ? `Friends • ${household.paxCount} Pax`
      : `Family • ${household.paxCount} Pax`;

  const modeBadgeTone: BadgeTone = isIndividual
    ? 'navy'
    : isFriendGroup
      ? 'indigo'
      : household.stayType === 'RESIDING'
        ? 'indigo'
        : 'teal';

  return (
    <SectionCard className="gap-2.5">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5 flex-wrap">
            <View className="w-5 h-5 rounded-md bg-navy-50 dark:bg-slate-800 items-center justify-center">
              {isIndividual ? (
                <User color="#6366F1" size={12} />
              ) : (
                <Users color="#1B365D" size={12} />
              )}
            </View>
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              {household.groupName}
            </Text>
            <Badge label={modeBadgeLabel} tone={modeBadgeTone} />
            <Badge
              label={invLabel}
              tone={INVITATION_TONE[invType] || 'neutral'}
            />
          </View>
          <Text className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {isIndividual
              ? `Single Invite • ${household.originCity}${
                  household.phone ? ` • ${household.phone}` : ''
                }`
              : `${isFriendGroup ? 'Lead' : 'Captain'}: ${household.captain} • ${household.originCity}`}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-1.5">
        <View className="flex-1 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
          <Text className="text-slate-400 text-[9px]">Outbound</Text>
          <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
            {household.outboundTicket ? household.outboundTicket.status : 'Pending'}
          </Text>
        </View>
        <View className="flex-1 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
          <Text className="text-slate-400 text-[9px]">Return</Text>
          <Text
            className={`text-[10px] font-bold ${
              !household.returnTicket
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {household.returnTicket ? household.returnTicket.status : 'Missing'}
          </Text>
        </View>
        <View className="flex-1 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
          <Text className="text-slate-400 text-[9px]">Gov IDs</Text>
          <Text
            className={`text-[10px] font-bold ${
              household.idStatus === 'VERIFIED' ||
              household.idStatus === 'NOT_REQ'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {household.stayType === 'VISITING'
              ? 'Local'
              : `${verifiedCount}/${household.paxCount} Verified`}
          </Text>
        </View>
      </View>

      <View className="pt-1.5 border-t border-slate-100 dark:border-slate-800 flex-row flex-wrap gap-1">
        {household.members.map((m, idx) => (
          <View
            key={m.id || `${m.name}-${idx}`}
            className={`flex-row items-center gap-1 px-2 py-0.5 rounded-full ${
              m.idMasked
                ? 'bg-slate-100 dark:bg-slate-800'
                : 'bg-rose-50 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-700/50'
            }`}
          >
            <Text
              className={`text-[10px] font-medium ${
                m.idMasked
                  ? 'text-slate-700 dark:text-slate-200'
                  : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {m.name.split(' ')[0]} ({m.age}
              {m.gender})
            </Text>
            {m.idMasked ? (
              <BadgeCheck color="#10B981" size={12} />
            ) : (
              <AlertCircle color="#F43F5E" size={12} />
            )}
          </View>
        ))}
      </View>

      {onEdit || onDelete ? (
        <View className="flex-row items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {onEdit ? (
            <TouchableRipple
              borderless
              onPress={onEdit}
              rippleColor={
                isDark ? 'rgba(255,255,255,0.14)' : 'rgba(27,54,93,0.12)'
              }
              accessibilityRole="button"
              accessibilityLabel={`Edit ${household.groupName}`}
              className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <View className="flex-row items-center gap-1">
                <Pencil color={isDark ? '#E2E8F0' : '#1B365D'} size={12} />
                <Text className="text-[10.5px] font-bold text-navy-900 dark:text-slate-200">
                  Edit
                </Text>
              </View>
            </TouchableRipple>
          ) : null}
          {onDelete ? (
            <TouchableRipple
              borderless
              onPress={onDelete}
              rippleColor="rgba(225,29,72,0.16)"
              accessibilityRole="button"
              accessibilityLabel={`Delete ${household.groupName}`}
              className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 overflow-hidden"
            >
              <View className="flex-row items-center gap-1">
                <Trash2 color={isDark ? '#FB7185' : '#E11D48'} size={12} />
                <Text className="text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                  Delete
                </Text>
              </View>
            </TouchableRipple>
          ) : null}
        </View>
      ) : null}
    </SectionCard>
  );
}
