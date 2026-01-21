export const validateRequest = (payload: any, payloadRules: any) => {
    const options = {
        abortEarly: false, // include all errors
        allowUnknown: true, // ignore unknown props
        stripUnknown: true, // remove unknown props
    }

    const { error } = payloadRules.validate(payload, options)

    if (!error) return null

    const response = error.details.reduce((acc: any, detail: any) => {
        const description = detail.message.replace(/"/g, '')
        return {
            ...acc,
            [detail.context.key]:
                description[0].toUpperCase() + description.slice(1),
        }
    }, {})

    return Object.keys(response).length !== 0 ? response : null
}
