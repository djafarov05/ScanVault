import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';

export type QrCodeManagerBackfillState = {
  requestId: number;
  mode: 'base' | 'search';
  signature: string;
};

export type QrCodeManagerDeleteFlowParams = {
  isRemoteDataMode: boolean;
  savedCodes: SavedCode[];
  remoteCodes: SavedCode[];
  remoteSearchCodes: SavedCode[];
  remoteHasMore: boolean;
  remoteNextOffset: number | null;
  remoteSearchHasMore: boolean;
  remoteSearchNextOffset: number | null;
  remoteBaseSignature: string;
  remoteSearchSignature: string;
  remoteSearchQuerySignature: string;
  effectiveSearchQuery: string;
  selectedFilter: string;
  deleteSavedCode: (codeId: string) => Promise<void>;
  codeMatchesFilter: (code: SavedCode, filter: string) => boolean;
  codeMatchesSearch: (code: SavedCode, search: string) => boolean;
  upsertRemoteCode: (currentCodes: SavedCode[], code: SavedCode) => SavedCode[];
  bumpRemoteMutationEpoch: () => number;
  suppressDeletedCode: (codeId: string, ttlMs?: number) => void;
  clearDeletedCodeSuppression: (codeId: string) => void;
  fetchRemoteCodesPage: (
    offset: number,
    replace: boolean,
    options?: { silent?: boolean; allowStaleMutationEpoch?: boolean },
  ) => Promise<void>;
  fetchRemoteCodeSearchPage: (
    offset: number,
    replace: boolean,
    search: string,
    options?: { silent?: boolean; allowStaleMutationEpoch?: boolean },
  ) => Promise<void>;
  setRemoteCodes: Dispatch<SetStateAction<SavedCode[]>>;
  setRemoteSearchCodes: Dispatch<SetStateAction<SavedCode[]>>;
  setRemoteTotalCount: Dispatch<SetStateAction<number>>;
  setIsDeleteBackfillLoading: Dispatch<SetStateAction<boolean>>;
  setAnimatedEntryIds: Dispatch<SetStateAction<string[]>>;
  setPreparedEntryIds: Dispatch<SetStateAction<string[]>>;
  queuedEntryAnimationIdsRef: MutableRefObject<string[]>;
  remoteCodesRef: MutableRefObject<SavedCode[]>;
  remoteSearchCodesRef: MutableRefObject<SavedCode[]>;
  latestProviderSavedCodesRef: MutableRefObject<SavedCode[]>;
  blockLoadMoreUntilUserScrollRef: MutableRefObject<boolean>;
  deleteBackfillRequestIdRef: MutableRefObject<number>;
  activeDeleteBackfillRef: MutableRefObject<QrCodeManagerBackfillState | null>;
  deletingCodeIds: string[];
  setDeletingCodeIds: Dispatch<SetStateAction<string[]>>;
  setFinalizedDeletingCodeIds: Dispatch<SetStateAction<string[]>>;
};

export type QrCodeManagerDeleteFlowResult = {
  handleDeleteCode: (codeId: string) => void;
  handleDeleteCodeAnimationComplete: (codeId: string) => void;
};

export type QrCodeManagerDeleteControlsParams = QrCodeManagerDeleteFlowParams & {
  displayedCodesForRender: SavedCode[];
  swipeInteractionsEnabled: boolean;
  swipeDeleteConfirmationEnabled: boolean;
  setSwipeDeleteConfirmationEnabled: (enabled: boolean) => Promise<void>;
};
