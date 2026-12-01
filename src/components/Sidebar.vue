<script setup>
import { routes } from '@/router';
import { AkDashboard, CoBrandCodesandbox } from '@kalimahapps/vue-icons';

const navRoutes = routes.filter(
  route => route.meta?.showInSidebar
)

</script>
<template>
    <div class="grid  grid-cols-[250px_1fr] gap-18">
        <aside class=" sticky top-7 flex  self-start  flex-col">
            <div class="flex items-center gap-4">
                <span class=" w-10 h-10 bg-(--accent) place-items-center grid rounded-xl">
                    <CoBrandCodesandbox class="w-6 h-6 text-(--accent-ink)" />
                </span>
                <div><strong class="block font-(--f-display) text-2xl">مخزنى</strong><small>إدارة المخزون</small></div>
            </div>
            <nav aria-label="التنقل" class="flex flex-col gap-1 my-4">
                <router-link v-for="r in navRoutes" :key="r.name" :to="r.path" class="flex items-center gap-2.5 text-(--ink) rounded-lg py-2.5 px-3 hover:bg-(--surface2)" exact-active-class="active" >
                  <div v-if="r.meta" class="flex items-center gap-2.5"> <AkDashboard /><span >{{ r.meta.title }}</span></div> 
                    <em v-if="r.name === 'dashboard' > 0" class="badge"></em>
                </router-link>
            </nav>
            <div class="storage">
                <span class="dot local"></span>
                <span class="">البيانات محفوظة في هذا المتصفح فقط. خذ نسخة احتياطية من الإعدادات بشكل دوري.</span>
            </div>
        </aside>
    </div>
</template>