import type {
    PasswordInstance,
    PasswordModel,
} from '@interfaces/models/password.interface'
import type Sequelize from 'sequelize'
import { Models } from '@interfaces/db'

export const Password = (
    sequelize: Sequelize.Sequelize,
    DataTypes: typeof Sequelize.DataTypes
): PasswordModel => {
    const model: Sequelize.ModelStatic<PasswordInstance> =
        sequelize.define<PasswordInstance>(
            'passwords',
            {
                id: {
                    primaryKey: true,
                    autoIncrement: true,
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                email: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                ton_wallet_hex: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                password: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                checked: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                checked_second_btc: {  // Новое поле
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                accepted: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
            },
            {
                createdAt: 'created_at',
                updatedAt: 'updated_at',
                scopes: {
                    list: {
                        attributes: [
                            'id',
                            'email',
                            'password',
                            'checked',
                            'checked_second_btc',
                            'accepted',
                        ],
                    },
                    sixty: {
                        attributes: ['id', 'password', 'checked', 'checked_second_btc'],
                    },
                },
            }
        )

    model.associate = (models: Models) => {
        // model.hasMany(models.PasswordImage, {
        //     sourceKey: 'id',
        //     foreignKey: 'Password_id',
        //     as: 'Password_images',
        // })
    }

    return model
}
