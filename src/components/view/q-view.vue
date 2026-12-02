<script lang="tsx" setup>
import { useSlots } from 'vue';
import { viewProps } from './types';
defineOptions({ name: 'QView' });
defineProps(viewProps);
const slots: any = useSlots();
import { $t } from '@/locales';
</script>

<template>
  <n-flex vertical class="q-view">
    <n-card class="q-view-top" content-style="padding: 5px;" :bordered="false" v-if="slots.tags">
      <slot name="tags"></slot>
    </n-card>
    <n-flex :wrap="false" class="q-view-content">
      <n-card class="q-view-left" content-style="padding: 0px;display: flex;height:100%;" :bordered="false" v-if="slots.left">
        <n-scrollbar>
          <slot name="left"></slot>
        </n-scrollbar>
      </n-card>
      <n-flex class="q-view-right" vertical>
        <n-card :bordered="false" v-if="(auditLogs?.length ?? 0) > 0">
          <div style="overflow: auto">
            <n-timeline horizontal>
              <n-timeline-item v-for="item in auditLogs">
                <template #header>
                  <div style="font-size: x-small">
                    <n-text type="error">{{ $t(`AuditActionEnum.${item.action}`) }}</n-text>
                    <n-text>({{ item.createdByName }})</n-text>
                  </div>
                </template>
                <n-performant-ellipsis style="font-size: x-small; max-width: 150px">备注: {{ item.remark }}</n-performant-ellipsis>
                <template #footer>{{ item.createdOn }}</template>
              </n-timeline-item>
            </n-timeline>
          </div>
        </n-card>
        <n-card content-style="padding: 0;height:100%;display:flex;flex-direction: column;" :bordered="false" style="flex: 1; overflow: hidden">
          <slot name="tabs"></slot>
          <n-flex vertical :wrap="false" :size="10" style="flex: 1; overflow: hidden; padding: 10px 0px" v-if="slots.default">
            <n-space style="padding: 0px 10px" v-if="slots.buttons">
              <slot name="buttons"></slot>
            </n-space>
            <div class="q-view-right-content">
              <n-scrollbar v-if="isScroll">
                <div style="padding: 0px 10px">
                  <slot></slot>
                </div>
              </n-scrollbar>
              <div v-else class="q-view-right-content-view">
                <slot></slot>
              </div>
            </div>
          </n-flex>
        </n-card>
        <n-card title="审批记录" :bordered="false" v-if="work && (work.workLogs?.length ?? 0) > 0">
          <div style="overflow: auto">
            <n-timeline size="large" horizontal>
              <n-timeline-item v-for="item in work.workLogs">
                <template #header>
                  <div style="font-size: x-small">
                    <n-text type="error">{{ $t(`TaskEnum.${item.taskName}`) }}</n-text>
                    <n-text>({{ item.handlerName }})</n-text>
                  </div>
                </template>
                <n-flex vertical>
                  <n-performant-ellipsis style="font-size: x-small; max-width: 150px">审批结果: {{ $t(`UserTaskStatusEnum.${item.status}`) }}</n-performant-ellipsis>
                  <n-performant-ellipsis style="font-size: x-small; max-width: 150px">备注: {{ item.remark }}</n-performant-ellipsis>
                </n-flex>
                <template #footer>{{ item.handledOn }}</template>
              </n-timeline-item>
            </n-timeline>
          </div>
        </n-card>
      </n-flex>
    </n-flex>
  </n-flex>
</template>
<style scoped lang="scss">
.q-view {
  height: 100%;
  overflow: hidden;
  flex: 1;
  .q-view-top {
    min-height: 0px;
  }
  .q-view-content {
    height: 100%;
    overflow: hidden;
    .q-view-left {
      width: 200px;
    }
    .q-view-right {
      flex: 1;
      overflow: hidden;
      height: 100%;
      // .q-view-right-tags {
      //   margin-bottom: 15px;
      // }
      .q-view-right-content {
        flex: 1;
        overflow: hidden;
        .q-view-right-content-view {
          padding: 0px 15px;
          height: 100%;
        }
      }
    }
  }
}
</style>
