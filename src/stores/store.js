import { useSettingQuery, useUpdateSettingMutation } from "@/composables/useSetting"
import { defineStore } from "pinia"
import { watch } from "vue"
import { ref } from "vue"
import { toast } from "vue-sonner"


export const generalSettingsStore = defineStore('generalSettingsStore', () => {

    const warehouseName = ref('')
    const currency = ref('')
    const defaultMinStock = ref(0)


    const { data: setting, isLoading, error } = useSettingQuery()

    const { mutate: UpdateSetting } = useUpdateSettingMutation()


    watch(setting, (newSetting) => {
        if (newSetting) {
            setSettings(newSetting)
        }
    }, { immediate: true })



    //action to set the settings values
    const setSettings = (newSetting) => {
        warehouseName.value = newSetting.warehouseName || ''
        currency.value = newSetting.currency || ''
        defaultMinStock.value = newSetting.defaultMinStock || 0
    }

    const updateSettings = (payload) => {
        UpdateSetting(payload, {
            onSuccess: (data) => {
                if (data) {
                    setSettings(data)

                }
                toast.success('تم حفظ الإعدادات العامة بنجاح')
            },
            onError: (error) => {
                toast.error(error.message || 'حدث خطأ أثناء حفظ الإعدادات العامة')
            }
        })

    }

    return {
        warehouseName,
        currency,
        defaultMinStock,
        setting,
        isLoading,
        error,
        setSettings,
        updateSettings
    }

    })