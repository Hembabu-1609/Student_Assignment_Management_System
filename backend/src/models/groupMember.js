module.exports = (sequelize, DataTypes) => {
    const GroupMember = sequelize.define('GroupMember', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        role: { type: DataTypes.ENUM('member', 'owner'), defaultValue: 'member' }
    }, { timestamps: true });
    return GroupMember;
};
