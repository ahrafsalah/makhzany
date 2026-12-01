// v-focus: يركز على العنصر أول ما يظهر (بديل getElementById + nextTick)
export const vFocus = { mounted: el => el.focus() }
