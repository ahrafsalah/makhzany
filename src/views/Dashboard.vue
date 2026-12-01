<script setup>


// import { useCategoryQuery } from '@/composables/useCategory';
// import { useProductsQuery } from '@/composables/useProducts';
// import { AkPlus } from '@kalimahapps/vue-icons';
// import { computed } from 'vue';


// const {data:categories} = useCategoryQuery()

// const { data: productsData } = useProductsQuery()

// const startOfDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
// const products = computed(() => productsData.value ?? [])
//  const exp = it => {
//     if (!it.expiry) return null
//     const d = (new Date(it.expiry + 'T23:59:59').getTime() - Date.now()) / DAY
//     if (d < 0) return { t: 'منتهي الصلاحية', cls: 'bad', d }
//     if (d <= 30) return { t: 'ينتهي خلال ' + Math.ceil(d) + ' يوم', cls: 'warn', d }
//     return null
//   }
// console.log(products)
// const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
// const dtf = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
//  const df = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', year: 'numeric' })
//  const fmt = n => nf.format(Number(n) || 0)
//  const dt = t => dtf.format(new Date(t))
//  const dOnly = s => df.format(new Date(s + 'T12:00:00'))
//   const st = it => it.quantity <= 0 ? 'out' : (it.quantity <= (Number(it.minStock) || 0) ? 'low' : 'ok')
//   const stats = computed(() => {
//     const o = { costPrice: 0, retail: 0, units: 0, low: 0, out: 0, today: 0 }
//     const t0 = startOfDay(Date.now())
//     products.value.forEach(it => {
//       o.costPrice += it.quantity * it.costPrice; o.retail += it.quantity * it.sellPrice; o.units += it.quantity
//       const s = st(it); if (s === 'out') o.out++; else if (s === 'low') o.low++
//     })
//    // moves.value.forEach(m => { if (m.ts >= t0) o.today++ })
//     return o
//   })
//   const alerts = computed(() => stats.value.low + stats.value.out)
//   const reorder = computed(() => products.value.filter(it => st(it) !== 'ok'))
//   const expiring = computed(() => products.value.filter(it => exp(it) && it.qty > 0).sort((a, b) => exp(a).d - exp(b).d))

//    const mvTitle = m => {
//   const n = m.lines.length
//   const u = m.lines.reduce((s, l) => s + l.qty, 0)
//   if (m.type === 'adjust') return 'جرد ' + n + ' صنف'
//   return (n === 1 ? m.lines[0].name : n + ' أصناف') + ' · ' + fmt(u) + ' وحدة'
// }
//   function copyReorder() {
//     const txt = reorder.map(it => it.name + ' — ' + fmt(it.need) + ' ' + it.unit).join('\n')
//     navigator.clipboard?.writeText(txt).then(() => ui.toast('تم نسخ قائمة الشراء')).catch(() => {txt })
//     if (!navigator.clipboard)  txt
//   }

</script>
<template>
     <div>
          <!-- <div v-if="!products.length" class=" py-9 px-4 flex flex-col items-center gap-4 text-center bg-(--surface) border border-(--line) rounded-[14px] shadow-(--shadow)">
               <h2>المخزون فارغ</h2>
                <p class=" max-w-[46ch] text-(--muted) ">أضف أول صنف لك، أو حمّل بيانات تجريبية لتجرب النظام ثم احذفها من الإعدادات.</p>
        <div class="flex items-center gap-3 justify-center">
          <button class="btn bg-(--accent) text-(--accent-ink) border-(--accent)" @click="$route.push('/add-product')"><AkPlus/>إضافة أول صنف</button>
     
          <button class="btn" @click="$router.push('/settings')">استيراد من ملف</button>
          </div>
          </div>
           <template v-else>
        <div class="kpis">
          <div class="kpi"><div class="v">{{ stats.costPrice }}</div><div class="l">قيمة المخزون بسعر الشراء</div></div>
          <div class="kpi"><div class="v">{{ fmt(products.length) }}</div><div class="l">صنف · {{ fmt(stats.units) }} وحدة في المخزن</div></div>
          <div class="kpi" :class="{alert: alerts>0}"><div class="v">{{ fmt(alerts) }}</div><div class="l">تحتاج إعادة طلب ({{ stats.out }} نفدت)</div></div>
          <div class="kpi"><div class="v">{{ fmt(stats.today) }}</div><div class="l">حركة مسجلة اليوم</div></div>
        </div>
        <div class="grid2">
          <section class="panel">
            <header><h2>تحتاج إعادة طلب</h2><span class="acts"><router-link v-if="reorder.length" class="btn sm" :to="{ name: 'items', query: { st: 'low' } }">عرض الكل</router-link><button v-if="reorder.length" class="btn sm" @click="copyReorder">نسخ قائمة الشراء</button></span></header>
            <div v-if="!reorder.length" class="sub">كل الأصناف فوق الحد الأدنى.</div>
            <div class="list">
              <div class="li" v-for="it in reorder.slice(0,8)" :key="it.id">
                <div class="g"><b>{{ it.name }}</b><span class="sub">المتبقي {{ fmt(it.quantity) }} {{ it.unit }} · الحد الأدنى {{ fmt(it.minStock) }} · المقترح شراء {{ fmt(it.need) }}</span></div>
              <span class="pill" :class="st(it)">
  {{ st(it) === 'out' ? 'نفد المخزون' : 'مخزون منخفض' }}
</span>
                <button class="btn sm in" ">دخول</button>
              </div>
            </div>
            <div v-if="reorder.length>8" class="sub" style="margin-top:8px">و {{ reorder.length-8 }} أصناف أخرى في صفحة الأصناف.</div>
          </section>
          <section class="panel">
            <header><h2>آخر الحركات</h2><button class="btn sm" @click="$router.push('/moves')">كل الحركات</button></header>
            <!-- <div v-if="!moves.length" class="sub">لا توجد حركات بعد.</div> -->
            <!-- <div class="list">
              <div class="li" v-for="m in moves.slice(0,6)" :key="m.id">
                <span class="pill" :class="tcls[m.type]">{{ TYPE_L[m.type] }}</span>
                <div class="g"><b>{{ mvTitle(m) }}</b><span class="sub">{{ dt(m.ts) }} · {{ m.reason }}</span></div>
                <span class="num">{{ m.total }}</span>
              </div>
            </div> -->
          <!-- </section>
        </div>
        <div class="grid2"> -->
          <!-- <section class="panel">
            <header><h2>الدخول والخروج آخر 14 يوم</h2>
              <div class="legend"><span><i style="background:var(--ok)"></i>دخول</span><span><i style="background:var(--warn)"></i>خروج</span></div></header>
            <div class="days">
              <div class="day" v-for="d in series" :key="d.k" :title="d.t+' — دخول '+fmt(d.a)+' / خروج '+fmt(d.b)">
                <div class="cols"><i class="a" :style="{height:(d.a/seriesMax*100)+'%'}"></i><i class="b" :style="{height:(d.b/seriesMax*100)+'%'}"></i></div>
                <small class="num">{{ d.n }}</small>
              </div>
            </div>
            <div class="sub" style="margin-top:6px">الأعمدة بعدد الوحدات.</div>
          </section> -->
          <!-- <section class="panel">
            <header><h2>قيمة المخزون حسب الفئة</h2></header>
            <div class="bars">
              <div class="bar" v-for="c in categories.slice(0,7)" :key="c.name">
                <span>{{ c.name }}</span>
                <div class="tr"><i :style="{width:(c.costPrice/catMax*100)+'%'}"></i></div>
                <span class="num">{{ c.costPrice }}</span>
              </div>
            </div>
          </section>
        </div>
        <section class="panel" v-if="expiring.length">
          <header><h2>صلاحية تنتهي قريبًا</h2></header>
          <div class="list">
            <div class="li" v-for="it in expiring.slice(0,6)" :key="it.id">
              <div class="g"><b>{{ it.name }}</b><span class="sub">{{ fmt(it.quantity) }} {{ it.unit }} · ينتهي {{ dOnly(it.expiry) }}</span></div>
              <span class="pill"></span>
              <button class="btn sm out">خروج</button>
            </div>
          </div>
        </section>
      </template>-->
     </div> 
</template>
