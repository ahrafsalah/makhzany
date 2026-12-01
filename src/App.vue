<script setup>

import { AkArrowDown, AkArrowUp, AkPlus } from '@kalimahapps/vue-icons';
import Sidebar from './components/Sidebar.vue';
  import 'vue-sonner/style.css'
    import { Toaster, toast } from 'vue-sonner'

</script>

<template>
  <Toaster richColors  position="top-center" theme="dark" />
 <div class="grid grid-cols-[232px_minmax(0,1fr)] gap-18 max-w-380 mx-auto pt-5 pb-10">
 <Sidebar/>
 <div>

    <main class="flex flex-col gap-4.5">
      <router-view v-slot="{ Component, route }">
        <div v-if="!route.meta.hideActions" class="flex items-center justify-between gap-3">
          <h1>{{ route.meta.title }} </h1>
          <div class="flex items-center gap-3">
            <button class="btn bg-(--warn-soft) text-(--warn) border-transparent" @click="openMove('out')"><AkArrowUp/> تسجيل خروج</button>
            <button class="btn bg-(--ok-soft) text-(--ok) border-transparent" @click="openMove('in')"><AkArrowDown/> تسجيل دخول</button>
            <button class="btn  bg-(--accent) text-(--accent-ink) border-transparent" @click="openItem()"><AkPlus/> صنف جديد</button>
          </div>
        </div>
        <!-- KeepAlive: الصفحة تفضل بحالتها (فلاتر، تبويبات) لما تتنقل وترجع -->
        <Transition name="page" mode="out-in">
          <KeepAlive>
            <component :is="Component" :key="route.name" />
          </KeepAlive>
        </Transition>
      </router-view>
    </main>
 </div>
 </div>
</template>


