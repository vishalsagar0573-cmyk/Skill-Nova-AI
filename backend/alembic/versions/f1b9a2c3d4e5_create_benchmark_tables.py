"""create_benchmark_tables

Revision ID: f1b9a2c3d4e5
Revises: e7c2d3a1f4b8
Create Date: 2026-11-29 00:52:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'f1b9a2c3d4e5'
down_revision: Union[str, Sequence[str], None] = 'e7c2d3a1f4b8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'pipeline_benchmark_runs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('pipeline_type', sa.String(), nullable=False),
        sa.Column('total_duration_ms', sa.Float(), nullable=False),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('started_at', sa.DateTime(), nullable=False),
        sa.Column('completed_at', sa.DateTime(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pipeline_benchmark_runs_id'), 'pipeline_benchmark_runs', ['id'], unique=False)
    op.create_index(op.f('ix_pipeline_benchmark_runs_pipeline_type'), 'pipeline_benchmark_runs', ['pipeline_type'], unique=False)
    op.create_index(op.f('ix_pipeline_benchmark_runs_status'), 'pipeline_benchmark_runs', ['status'], unique=False)
    op.create_index(op.f('ix_pipeline_benchmark_runs_user_id'), 'pipeline_benchmark_runs', ['user_id'], unique=False)

    op.create_table(
        'pipeline_stage_metrics',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('run_id', sa.Integer(), nullable=False),
        sa.Column('stage_name', sa.String(), nullable=False),
        sa.Column('parent_stage', sa.String(), nullable=True),
        sa.Column('order_index', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('duration_ms', sa.Float(), nullable=False),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('error_type', sa.String(), nullable=True),
        sa.Column('started_at', sa.DateTime(), nullable=False),
        sa.Column('completed_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['run_id'], ['pipeline_benchmark_runs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pipeline_stage_metrics_id'), 'pipeline_stage_metrics', ['id'], unique=False)
    op.create_index(op.f('ix_pipeline_stage_metrics_run_id'), 'pipeline_stage_metrics', ['run_id'], unique=False)
    op.create_index(op.f('ix_pipeline_stage_metrics_stage_name'), 'pipeline_stage_metrics', ['stage_name'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_pipeline_stage_metrics_stage_name'), table_name='pipeline_stage_metrics')
    op.drop_index(op.f('ix_pipeline_stage_metrics_run_id'), table_name='pipeline_stage_metrics')
    op.drop_index(op.f('ix_pipeline_stage_metrics_id'), table_name='pipeline_stage_metrics')
    op.drop_table('pipeline_stage_metrics')

    op.drop_index(op.f('ix_pipeline_benchmark_runs_user_id'), table_name='pipeline_benchmark_runs')
    op.drop_index(op.f('ix_pipeline_benchmark_runs_status'), table_name='pipeline_benchmark_runs')
    op.drop_index(op.f('ix_pipeline_benchmark_runs_pipeline_type'), table_name='pipeline_benchmark_runs')
    op.drop_index(op.f('ix_pipeline_benchmark_runs_id'), table_name='pipeline_benchmark_runs')
    op.drop_table('pipeline_benchmark_runs')
