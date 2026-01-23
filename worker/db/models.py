from sqlalchemy import Column, String, Float, Integer, ForeignKey, DateTime, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
import datetime

Base = declarative_base()

class Match(Base):
    __tablename__ = 'matches'
    
    id = Column(String, primary_key=True) # match_id uuid
    status = Column(String, default='pending') # pending, processing, done, failed
    demo_url = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class PlayerStats(Base):
    __tablename__ = 'player_stats'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    match_id = Column(String, ForeignKey('matches.id'))
    steamid64 = Column(String)
    kills = Column(Integer, default=0)
    deaths = Column(Integer, default=0)
    assists = Column(Integer, default=0)
    headshots = Column(Integer, default=0)
    headshot_percentage = Column(Float, default=0.0)
    total_rounds = Column(Integer, default=0)
    kd_ratio = Column(Float, default=0.0)
    
    match = relationship("Match")

class WeaponStats(Base):
    __tablename__ = 'weapon_stats'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    match_id = Column(String, ForeignKey('matches.id'))
    steamid64 = Column(String)
    weapon_name = Column(String)
    kills = Column(Integer, default=0)
    headshots = Column(Integer, default=0)
    
    match = relationship("Match")
