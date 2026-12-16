import { Plus, Trash2, User, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { ChipSelector } from '@/components/ui/ChipSelector';
import {
  INVITATION_OTHER_PRESETS,
  INVITATION_TYPES,
} from '@/constants/categories';
import { useThemeControl } from '@/context/theme-context';
import { type HouseholdInput, householdSchema } from '@/schemas/guest.schema';
import { useAppStore } from '@/store/use-app-store';
import type {
  DietType,
  GenderType,
  GuestType,
  Household,
  InvitationType,
} from '@/types/models';
import { validateWithZod } from '@/utils/validation';

const GENDER_OPTIONS: GenderType[] = ['M', 'F', 'Other'];
const DIET_OPTIONS: DietType[] = ['Regular Veg', 'Jain', 'Non-Veg'];
const INDIVIDUAL_PAX_PRESETS = [1, 2, 3, 4, 5];

interface MemberDraftRow {
  key: string;
  name: string;
  phone: string;
  age: string;
  gender: GenderType;
  diet: DietType;
}

function createEmptyMember(seed = 1): MemberDraftRow {
  return {
    key: `member-${Date.now()}-${seed}-${Math.floor(Math.random() * 1000)}`,
    name: '',
    phone: '',
    age: '30',
    gender: 'M',
    diet: 'Regular Veg',
  };
}

function mapInitialMembers(
  initialValues: Household | null,
): MemberDraftRow[] {
  if (!initialValues?.members?.length) {
    return [createEmptyMember(1)];
  }
  return initialValues.members.map((m, idx) => ({
    key: m.id || `member-init-${idx}`,
    name: m.name || '',
    phone: m.phone || '',
    age: m.age !== undefined && m.age !== null ? String(m.age) : '30',
    gender: GENDER_OPTIONS.includes(m.gender) ? m.gender : 'M',
    diet: DIET_OPTIONS.includes(m.diet as DietType)
      ? (m.diet as DietType)
      : 'Regular Veg',
  }));
}

export interface AddHouseholdFormProps {
  initialValues?: Household | null;
  onSubmit: (data: HouseholdInput) => void | Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
}

export function AddHouseholdForm({
  initialValues = null,
  onSubmit,
  onCancel,
  loading = false,
}: AddHouseholdFormProps) {
  const showToast = useAppStore((s) => s.showToast);
  const { isDark } = useThemeControl();
  const isEditing = Boolean(initialValues);
  const initialMode: GuestType = initialValues?.guestType || 'INDIVIDUAL';
  const primaryMember = initialValues?.members?.[0];

  const [guestType, setGuestType] = useState<GuestType>(initialMode);

  // Individual fields
  const [guestName, setGuestName] = useState(
    initialMode === 'INDIVIDUAL'
      ? primaryMember?.name || initialValues?.groupName || ''
      : '',
  );
  const [phone, setPhone] = useState(
    initialMode === 'INDIVIDUAL'
      ? primaryMember?.phone || initialValues?.phone || ''
      : '',
  );
  const [pax, setPax] = useState(
    initialMode === 'INDIVIDUAL' && initialValues?.paxCount
      ? String(initialValues.paxCount)
      : '1',
  );
  const [age, setAge] = useState(
    initialMode === 'INDIVIDUAL' && primaryMember?.age !== undefined
      ? String(primaryMember.age)
      : '30',
  );
  const [gender, setGender] = useState<GenderType>(
    initialMode === 'INDIVIDUAL' &&
      primaryMember &&
      GENDER_OPTIONS.includes(primaryMember.gender)
      ? primaryMember.gender
      : 'M',
  );
  const [diet, setDiet] = useState<DietType>(
    initialMode === 'INDIVIDUAL' &&
      primaryMember &&
      DIET_OPTIONS.includes(primaryMember.diet as DietType)
      ? (primaryMember.diet as DietType)
      : 'Regular Veg',
  );

  // Family / Friend Group fields
  const [groupName, setGroupName] = useState(
    initialMode !== 'INDIVIDUAL' ? initialValues?.groupName || '' : '',
  );
  const [captain, setCaptain] = useState(
    initialMode !== 'INDIVIDUAL' ? initialValues?.captain || '' : '',
  );
  const [members, setMembers] = useState<MemberDraftRow[]>(() =>
    mapInitialMembers(initialValues),
  );

  // Invitation category fields
  const [invitationType, setInvitationType] = useState<InvitationType>(
    initialValues && INVITATION_TYPES.includes(initialValues.invitationType)
      ? initialValues.invitationType
      : 'Family',
  );
  const [invitationNote, setInvitationNote] = useState(
    initialValues?.invitationNote || 'Social',
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const isIndividual = guestType === 'INDIVIDUAL';
  const isFriendGroup = guestType === 'FRIEND_GROUP';

  const handleSwitchType = (nextType: GuestType) => {
    setErrors({});
    setGuestType(nextType);
    if (nextType === 'FRIEND_GROUP') {
      setInvitationType('Friend');
    } else if (nextType === 'FAMILY_GROUP') {
      setInvitationType('Family');
    }
  };

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const updateMemberField = <K extends keyof MemberDraftRow>(
    idx: number,
    field: K,
    value: MemberDraftRow[K],
  ) => {
    clearFieldError(`members.${idx}.${String(field)}`);
    setMembers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    );
  };

  const addMemberRow = () => {
    setMembers((prev) => [...prev, createEmptyMember(prev.length + 1)]);
  };

  const removeMemberRow = (idx: number) => {
    setErrors({});
    setMembers((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev,
    );
  };

  const handleSave = () => {
    const result = validateWithZod(householdSchema, {
      guestType,
      groupName,
      captain,
      guestName,
      phone,
      paxCount: isIndividual ? pax : members.length,
      age,
      gender,
      diet,
      members,
      invitationType,
      invitationNote: invitationType === 'Other' ? invitationNote : '',
    });

    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    onSubmit(result.data);
  };

  return (
    <View className="gap-3">
      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300 tracking-tight">
          Add Guest Mode
        </Text>
        <SegmentedTabs
          value={guestType}
          onChange={handleSwitchType}
          options={[
            {
              value: 'INDIVIDUAL',
              label: 'Individual',
              icon: (
                <User
                  color={
                    guestType === 'INDIVIDUAL'
                      ? isDark
                        ? '#FBBF24'
                        : '#1B365D'
                      : '#64748B'
                  }
                  size={13}
                />
              ),
            },
            {
              value: 'FAMILY_GROUP',
              label: 'Family',
              icon: (
                <Users
                  color={
                    guestType === 'FAMILY_GROUP'
                      ? isDark
                        ? '#FBBF24'
                        : '#1B365D'
                      : '#64748B'
                  }
                  size={13}
                />
              ),
            },
            {
              value: 'FRIEND_GROUP',
              label: 'Friends',
              icon: (
                <Users
                  color={
                    guestType === 'FRIEND_GROUP'
                      ? isDark
                        ? '#FBBF24'
                        : '#1B365D'
                      : '#64748B'
                  }
                  size={13}
                />
              ),
            },
          ]}
        />
      </View>

      {isIndividual ? (
        <>
          <AppInput
            label="Guest Full Name"
            required
            value={guestName}
            onChangeText={(val) => {
              clearFieldError('guestName');
              setGuestName(val);
            }}
            placeholder="e.g. Aarav Mehta"
            error={errors.guestName}
          />

          <View className="flex-row gap-2">
            <AppInput
              label="Mobile Number"
              value={phone}
              onChangeText={(val) => {
                clearFieldError('phone');
                setPhone(val);
              }}
              placeholder="+91 98..."
              keyboardType="phone-pad"
              error={errors.phone}
              className="flex-1"
            />
            <AppInput
              label="Age"
              required
              value={age}
              onChangeText={(val) => {
                clearFieldError('age');
                setAge(val.replace(/[^\d]/g, ''));
              }}
              placeholder="30"
              keyboardType="number-pad"
              error={errors.age}
              className="w-24"
            />
          </View>

          <View className="gap-1.5">
            <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Select Pax *
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-row gap-1.5 flex-1 flex-wrap">
                {INDIVIDUAL_PAX_PRESETS.map((count) => {
                  const selected = Number(pax) === count;
                  return (
                    <Pressable
                      key={count}
                      onPress={() => {
                        clearFieldError('paxCount');
                        setPax(String(count));
                      }}
                      className={`px-3 py-1.5 rounded-xl border ${
                        selected
                          ? 'bg-navy-900 dark:bg-amber-500 border-navy-900 dark:border-amber-500'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-extrabold ${
                          selected
                            ? 'text-white dark:text-navy-950'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {count}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <AppInput
                value={pax}
                onChangeText={(val) => {
                  clearFieldError('paxCount');
                  setPax(val.replace(/[^\d]/g, ''));
                }}
                placeholder="Pax"
                keyboardType="number-pad"
                error={errors.paxCount}
                className="w-20"
              />
            </View>
          </View>

          <View className="gap-1.5">
            <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Gender
            </Text>
            <ChipSelector
              items={GENDER_OPTIONS}
              selectedValue={gender}
              onSelect={setGender}
              accentTone="navy"
              wrap
            />
          </View>

          <View className="gap-1.5">
            <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
              Dietary Preference
            </Text>
            <ChipSelector
              items={DIET_OPTIONS}
              selectedValue={diet}
              onSelect={setDiet}
              accentTone="amber"
              wrap
            />
          </View>
        </>
      ) : (
        <>
          <View className="flex-row gap-2">
            <AppInput
              label={isFriendGroup ? 'Friend Group Name' : 'Family Group Name'}
              required
              value={groupName}
              onChangeText={(val) => {
                clearFieldError('groupName');
                setGroupName(val);
              }}
              placeholder={
                isFriendGroup
                  ? 'e.g. College Squad'
                  : 'e.g. Jaipur Rathore Family'
              }
              error={errors.groupName}
              className="flex-1"
            />
            <AppInput
              label={isFriendGroup ? 'Group Lead' : 'Family Captain'}
              required
              value={captain}
              onChangeText={(val) => {
                clearFieldError('captain');
                setCaptain(val);
              }}
              placeholder="Lead Name"
              error={errors.captain}
              className="flex-1"
            />
          </View>

          <View className="gap-2 pt-1">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2 flex-1">
                <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                  {isFriendGroup ? 'Friends Roster' : 'Family Members'}
                </Text>
                <Badge
                  label={`${members.length} Pax`}
                  tone="emerald"
                  className="rounded-full"
                />
              </View>
              <Pressable
                onPress={addMemberRow}
                className="flex-row items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-500"
              >
                <Plus color="#0F213E" size={12} strokeWidth={2.75} />
                <Text className="text-[10.5px] font-extrabold text-navy-950">
                  {isFriendGroup ? 'Add Friend' : 'Add Member'}
                </Text>
              </Pressable>
            </View>

            <View className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <Text className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
                {isFriendGroup
                  ? 'Friend Group rule: Full details and phone number are mandatory for every friend.'
                  : 'Family Group rule: Name, age, gender, and diet are mandatory; phone number is optional.'}
              </Text>
            </View>

            {members.map((member, idx) => (
              <View
                key={member.key}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 gap-2.5"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-[11px] font-extrabold text-navy-900 dark:text-amber-300">
                    {isFriendGroup
                      ? `Friend #${idx + 1}`
                      : `Member #${idx + 1}`}
                  </Text>
                  {members.length > 1 ? (
                    <Pressable
                      onPress={() => removeMemberRow(idx)}
                      accessibilityLabel={`Remove member ${idx + 1}`}
                      className="flex-row items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-500/15"
                    >
                      <Trash2
                        color={isDark ? '#FB7185' : '#E11D48'}
                        size={12}
                      />
                      <Text className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                        Remove
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <AppInput
                  label="Full Name"
                  required
                  value={member.name}
                  onChangeText={(val) => updateMemberField(idx, 'name', val)}
                  placeholder="Member full name"
                  error={errors[`members.${idx}.name`]}
                />

                <View className="flex-row gap-2">
                  <AppInput
                    label={isFriendGroup ? 'Phone Number' : 'Phone (Optional)'}
                    required={isFriendGroup}
                    value={member.phone}
                    onChangeText={(val) => updateMemberField(idx, 'phone', val)}
                    placeholder="+91 98..."
                    keyboardType="phone-pad"
                    error={errors[`members.${idx}.phone`]}
                    className="flex-1"
                  />
                  <AppInput
                    label="Age"
                    required
                    value={String(member.age)}
                    onChangeText={(val) =>
                      updateMemberField(
                        idx,
                        'age',
                        val.replace(/[^\d]/g, ''),
                      )
                    }
                    placeholder="30"
                    keyboardType="number-pad"
                    error={errors[`members.${idx}.age`]}
                    className="w-24"
                  />
                </View>

                <View className="gap-1">
                  <Text className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    Gender & Diet *
                  </Text>
                  <View className="gap-1.5">
                    <ChipSelector
                      items={GENDER_OPTIONS}
                      selectedValue={member.gender}
                      onSelect={(val) => updateMemberField(idx, 'gender', val)}
                      accentTone="navy"
                      wrap
                    />
                    <ChipSelector
                      items={DIET_OPTIONS}
                      selectedValue={member.diet}
                      onSelect={(val) => updateMemberField(idx, 'diet', val)}
                      accentTone="amber"
                      wrap
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      <View className="gap-1.5">
        <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300 tracking-tight">
          Invitation Type *
        </Text>
        <ChipSelector
          items={INVITATION_TYPES}
          selectedValue={invitationType}
          onSelect={(val) => {
            clearFieldError('invitationNote');
            setInvitationType(val);
          }}
          accentTone="amber"
          wrap
        />
      </View>

      {invitationType === 'Other' ? (
        <View className="gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <View className="gap-1">
            <Text className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
              Other Category (Quick Select)
            </Text>
            <ChipSelector
              items={INVITATION_OTHER_PRESETS}
              selectedValue={invitationNote}
              onSelect={(val) => {
                clearFieldError('invitationNote');
                setInvitationNote(val);
              }}
              accentTone="navy"
              wrap
            />
          </View>
          <AppInput
            label="Specify Other Tag"
            required
            value={invitationNote}
            onChangeText={(val) => {
              clearFieldError('invitationNote');
              setInvitationNote(val);
            }}
            placeholder="e.g. Social, Neighbor, Business"
            error={errors.invitationNote}
          />
        </View>
      ) : null}

      <View className="flex-row gap-2 pt-1">
        {onCancel ? (
          <AppButton
            label="Cancel"
            onPress={onCancel}
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={loading}
            className="flex-1"
          />
        ) : null}
        <AppButton
          label={
            isEditing
              ? 'Save Changes'
              : isIndividual
                ? `Add Individual (${Number(pax) || 1} Pax)`
                : isFriendGroup
                  ? `Save Friend Group (${members.length})`
                  : `Save Family Group (${members.length})`
          }
          onPress={handleSave}
          variant="primary"
          size="md"
          fullWidth={!onCancel}
          loading={loading}
          className={onCancel ? 'flex-1' : ''}
        />
      </View>
    </View>
  );
}
