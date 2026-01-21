import type Sequelize from 'sequelize'
import type { Models } from '@interfaces/db'
import { UsersInstance, UsersModel } from '@interfaces/models/users.interface'

export const Users = (
    sequelize: Sequelize.Sequelize,
    DataTypes: typeof Sequelize.DataTypes
): UsersModel => {
    const model: Sequelize.ModelStatic<UsersInstance> =
        sequelize.define<UsersInstance>(
            'users',
            {
                id: {
                    primaryKey: true,
                    autoIncrement: true,
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                salt: {
                    type: DataTypes.STRING,
                    field: 'salt',
                    allowNull: true,
                },
                crypted_password: {
                    type: DataTypes.STRING,
                    field: 'crypted_password',
                    allowNull: true,
                },
                email: {
                    type: DataTypes.STRING,
                    field: 'email',
                    allowNull: true,
                    unique: true, // уникальность email
                    validate: {
                        isEmail: true, // проверка на корректность email
                    },
                },
                ton_wallet_address_hex: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                ton_wallet_public_key: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                is_admin: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                predel: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    defaultValue: 500,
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
                            'is_admin',
                            'ton_wallet_address_hex',
                        ],
                    },
                    ton: {
                        attributes: ['id', 'ton_wallet_address_hex'],
                    },
                },
            }
        )

    model.associate = (models: Models) => {
        // model.hasMany(models.Room, {
        //     sourceKey: 'id',
        //     foreignKey: 'first_player_id',
        //     as: 'first_player',
        // })
        // model.hasMany(models.Room, {
        //     sourceKey: 'id',
        //     foreignKey: 'second_player_id',
        //     as: 'second_player',
        // })
    }

    return model
}
